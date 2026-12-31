import { expect }          from 'chai'
import Mongoose            from 'mongoose'
import { MongoDBDatabase } from '../../sources/MongoDBDatabase.js'

const flush = () => new Promise( ( resolve ) => setTimeout( resolve, 0 ) )

function createSilentLogger() {

	return {
		log() {},
		warn() {},
		error() {},
		info() {}
	}

}

function createRecordingLogger() {

	const logs   = []
	const errors = []
	const warns  = []

	return {
		logs,
		errors,
		warns,
		logger: {
			log:   ( message ) => logs.push( message ),
			warn:  ( message ) => warns.push( message ),
			error: ( error )   => errors.push( error ),
			info:  () => {}
		}
	}

}

function createFakeDriver( options = {} ) {

	return {
		connect:    options.connect    ?? ( () => Promise.resolve( { name: 'fake-driver' } ) ),
		connection: {
			close: options.close ?? ( () => {} ),
			on:    options.on    ?? ( () => {} )
		}
	}

}

// The abstract database setters reject null and undefined for driver, application,
// router and plugins, so every construction needs at least the application and the router
function createMongoDatabase( overrides = {} ) {

	return new MongoDBDatabase( {
		application: { name: 'application' },
		router:      { name: 'router' },
		plugins:     [],
		logger:      createSilentLogger(),
		...overrides
	} )

}

describe( 'MongoDBDatabaseUnits', () => {

	describe( 'constructor', () => {

		it( 'defaults databaseUrl to an empty string and databaseOptions to the mongoose legacy options', () => {

			const database = createMongoDatabase()

			expect( database.databaseUrl ).to.equal( '' )
			expect( database.databaseOptions ).to.deep.equal( {
				useNewUrlParser:    true,
				useUnifiedTopology: true
			} )

		} )

		it( 'always uses the real mongoose driver, whatever the parameters say', () => {

			const database = createMongoDatabase( { driver: { fake: true } } )

			expect( database.driver ).to.equal( Mongoose )

		} )

		it( 'replaces databaseOptions entirely, it does not deep merge them', () => {

			const database = createMongoDatabase( { databaseOptions: { maxPoolSize: 5 } } )

			expect( database.databaseOptions ).to.deep.equal( { maxPoolSize: 5 } )

		} )

		it( 'accepts a databaseUrl and a logger through the parameters', () => {

			const logger   = createSilentLogger()
			const database = createMongoDatabase( { databaseUrl: 'mongodb://localhost/itee', logger } )

			expect( database.databaseUrl ).to.equal( 'mongodb://localhost/itee' )
			expect( database.logger ).to.equal( logger )

		} )

		it( 'throws when the application is left out, the abstract setter rejects null', () => {

			expect( () => new MongoDBDatabase( { driver: Mongoose } ) ).to.throw( TypeError, /Application cannot be null/ )

		} )

	} )

	describe( 'init', () => {

		it( 'does not throw, the abstract init is an empty stub', () => {

			const database = createMongoDatabase()

			expect( () => database.init() ).to.not.throw()

		} )

	} )

	describe( 'close', () => {

		it( 'delegates to the driver connection close with the given callback', () => {

			const database = createMongoDatabase()
			const closes   = []

			database.driver = createFakeDriver( {
				close: ( callback ) => closes.push( callback )
			} )

			const callback = () => {}

			database.close( callback )

			expect( closes ).to.deep.equal( [ callback ] )

		} )

	} )

	describe( 'on', () => {

		it( 'forwards the whitelisted event names to the driver connection', () => {

			const database = createMongoDatabase()
			const events   = []

			database.driver = createFakeDriver( {
				on: ( eventName, callback ) => events.push( [ eventName, callback ] )
			} )

			const availableEventNames = [ 'connecting', 'connected', 'open', 'disconnecting', 'disconnected', 'reconnected', 'close', 'error' ]

			for ( const eventName of availableEventNames ) {

				const callback = () => {}

				database.on( eventName, callback )

				expect( events ).to.deep.include( [ eventName, callback ] )

			}

			expect( events ).to.have.lengthOf( availableEventNames.length )

		} )

		it( 'silently ignores any event name outside of the whitelist', () => {

			const database = createMongoDatabase()
			const events   = []

			database.driver = createFakeDriver( {
				on: ( eventName ) => events.push( eventName )
			} )

			database.on( 'notAnEvent', () => {} )

			expect( events ).to.deep.equal( [] )

		} )

	} )

	describe( 'connect', () => {

		it( 'logs the connection info then the masked connection url', async () => {

			const recorded = createRecordingLogger()

			const database = createMongoDatabase( {
				databaseUrl: 'mongodb://user:secret@localhost:27017/itee',
				logger:      recorded.logger
			} )

			database.driver = createFakeDriver( {
				connect: () => Promise.resolve( { name: 'fake-driver' } )
			} )

			database.connect()

			await flush()

			expect( recorded.logs[ 0 ] ).to.deep.equal( { name: 'fake-driver' } )
			expect( recorded.logs[ 1 ] ).to.equal( 'MongoDB at mongodb://user:*******@localhost:27017/itee is connected !' )
			expect( recorded.errors ).to.deep.equal( [] )

		} )

		it( 'logs the url as is when it contains no credentials', async () => {

			const recorded = createRecordingLogger()

			const database = createMongoDatabase( {
				databaseUrl: 'mongodb://localhost:27017/itee',
				logger:      recorded.logger
			} )

			database.driver = createFakeDriver()

			database.connect()

			await flush()

			expect( recorded.logs[ 1 ] ).to.equal( 'MongoDB at mongodb://localhost:27017/itee is connected !' )

		} )

		it( 'logs the error when the driver connection rejects', async () => {

			const recorded = createRecordingLogger()
			const error    = new Error( 'boom' )

			const database = createMongoDatabase( {
				databaseUrl: 'mongodb://localhost/itee',
				logger:      recorded.logger
			} )

			database.driver = createFakeDriver( {
				connect: () => Promise.reject( error )
			} )

			database.connect()

			await flush()

			expect( recorded.errors ).to.deep.equal( [ error ] )
			expect( recorded.logs ).to.deep.equal( [] )

		} )

		it( 'is fire and forget, it returns undefined', () => {

			const database = createMongoDatabase()

			database.driver = createFakeDriver()

			expect( database.connect() ).to.equal( undefined )

		} )

		it.skip( 'BUG - connect crashes with an unhandled rejection when the logger is null', async () => {

			// Expected : a missing logger is tolerated or defaults to a console logger
			// Actual    : `this.logger.log( info )` throws a TypeError inside the promise chain,
			//             the `.catch` handler then throws again on `this.logger.error( err )`,
			//             resulting in an unhandled promise rejection
			const database = createMongoDatabase( { logger: null } )

			expect( database.logger ).to.equal( null )

			database.driver = createFakeDriver()

			database.connect()

			await flush()

		} )

	} )

} )