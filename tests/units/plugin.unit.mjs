import { expect }       from 'chai'
import { join }         from 'node:path'
import { MongoDBPlugin } from '../../sources/MongoDBPlugin.js'

const fixturesDirectory = join( import.meta.dirname, 'fixtures' )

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
			error: ( message ) => errors.push( message ),
			info:  () => {}
		}
	}

}

function createPlugin( parameters = {} ) {

	const recorded = createRecordingLogger()

	return {
		recorded,
		plugin: new MongoDBPlugin( { logger: recorded.logger, ...parameters } )
	}

}

describe( 'MongoDBPluginUnits', () => {

	describe( 'constructor', () => {

		it( 'defaults types and schemas to empty arrays and inherits the abstract defaults', () => {

			const { plugin } = createPlugin()

			expect( plugin.types ).to.deep.equal( [] )
			expect( plugin.schemas ).to.deep.equal( [] )
			expect( plugin.controllers ).to.be.instanceOf( Map )
			expect( plugin.descriptors ).to.deep.equal( [] )

		} )

		it( 'accepts types and schemas through the parameters', () => {

			const types   = [ function TypeA() {} ]
			const schemas = [ { name: 'SchemaA' } ]

			const { plugin } = createPlugin( { types, schemas } )

			expect( plugin.types ).to.equal( types )
			expect( plugin.schemas ).to.equal( schemas )

		} )

		it( 'sets __dirname to undefined as the abstract plugin does', () => {

			const { plugin } = createPlugin()

			expect( plugin.__dirname ).to.equal( undefined )

		} )

	} )

	describe( 'addSchema / addType', () => {

		it( 'pushes the value and returns itself for fluency', () => {

			const { plugin }        = createPlugin()
			const type              = function TypeA() {}
			const schema            = { name: 'SchemaA' }

			expect( plugin.addType( type ) ).to.equal( plugin )
			expect( plugin.addSchema( schema ) ).to.equal( plugin )
			expect( plugin.types ).to.deep.equal( [ type ] )
			expect( plugin.schemas ).to.deep.equal( [ schema ] )

		} )

	} )

	describe( 'types / schemas setters', () => {

		it( 'accepts any value without validation, unlike the abstract controllers setter', () => {

			const { plugin } = createPlugin()

			expect( () => { plugin.types = null } ).to.not.throw()
			expect( () => { plugin.schemas = undefined } ).to.not.throw()
			expect( plugin.types ).to.equal( null )
			expect( plugin.schemas ).to.equal( undefined )

			expect( () => { plugin.controllers = null } ).to.throw( TypeError )

		} )

	} )

	describe( '_searchLocalTypes', () => {

		it( 'warns and returns when the types folder does not exist', () => {

			const { recorded, plugin } = createPlugin()

			plugin.__dirname = join( fixturesDirectory, 'missing-directory' )

			plugin._searchLocalTypes()

			expect( recorded.warns ).to.deep.equal( [
				`Unable to find "types" folder for path "${ join( fixturesDirectory, 'missing-directory', 'types' ) }"`
			] )
			expect( recorded.logs ).to.deep.equal( [] )
			expect( plugin.types ).to.deep.equal( [] )

		} )

		it( 'requires every file under the types folder and pushes them', () => {

			const { recorded, plugin } = createPlugin()

			plugin.__dirname = fixturesDirectory

			plugin._searchLocalTypes()

			expect( recorded.logs ).to.deep.equal( [ `Add types from: ${ join( fixturesDirectory, 'types' ) }` ] )
			expect( plugin.types ).to.have.lengthOf( 1 )
			expect( plugin.types[ 0 ].name ).to.equal( 'FakeType' )

		} )

	} )

	describe( '_registerTypes', () => {

		it( 'logs and calls every type with the given driver', () => {

			const { recorded, plugin } = createPlugin()
			const mongoose             = {}

			plugin.addType( function FakeType( driver ) {

				driver.registered = true

			} )

			plugin._registerTypes( mongoose )

			expect( mongoose.registered ).to.equal( true )
			expect( recorded.logs ).to.deep.equal( [ 'Register type: FakeType' ] )

		} )

	} )

	describe( '_searchLocalSchemas', () => {

		it( 'warns and returns when the schemas folder does not exist', () => {

			const { recorded, plugin } = createPlugin()

			plugin.__dirname = join( fixturesDirectory, 'missing-directory' )

			plugin._searchLocalSchemas()

			expect( recorded.warns ).to.deep.equal( [
				`Unable to find "schemas" folder for path "${ join( fixturesDirectory, 'missing-directory', 'schemas' ) }"`
			] )
			expect( plugin.schemas ).to.deep.equal( [] )

		} )

		it( 'skips empty files and requires the others', () => {

			const { recorded, plugin } = createPlugin()

			plugin.__dirname = fixturesDirectory

			plugin._searchLocalSchemas()

			expect( plugin.schemas ).to.have.lengthOf( 1 )
			expect( plugin.schemas[ 0 ].name ).to.equal( 'FakeSchema' )

			const emptySchemaWarn = recorded.warns.find( ( warning ) => warning.startsWith( 'Skip empty local database schema:' ) )

			expect( emptySchemaWarn ).to.be.a( 'string' )
			expect( emptySchemaWarn ).to.include( 'emptySchema.cjs' )

		} )

	} )

	describe( '_registerSchemas', () => {

		it( 'calls registerModelTo when the schema exposes it', () => {

			const { recorded, plugin } = createPlugin()
			const mongoose             = {}

			plugin.addSchema( {
				name: 'WithModelSchema',
				registerModelTo( driver ) {

					driver.registered = true

				}
			} )

			plugin._registerSchemas( mongoose )

			expect( mongoose.registered ).to.equal( true )
			expect( recorded.logs ).to.deep.equal( [ 'Register schema: WithModelSchema' ] )

		} )

		it( 'calls the schema itself when it is a bare function', () => {

			const { recorded, plugin } = createPlugin()
			const mongoose             = {}

			function BareSchema( driver ) {

				driver.registered = true

			}

			plugin.addSchema( BareSchema )

			plugin._registerSchemas( mongoose )

			expect( mongoose.registered ).to.equal( true )
			expect( recorded.logs ).to.deep.equal( [ 'Register schema: BareSchema' ] )

		} )

		it( 'logs an error when the schema is neither a function nor exposes registerModelTo', () => {

			const { recorded, plugin } = createPlugin()

			plugin.addSchema( { name: 'NotCallableSchema' } )

			plugin._registerSchemas( {} )

			expect( recorded.errors ).to.have.lengthOf( 1 )
			expect( recorded.errors[ 0 ] ).to.equal( 'Unable to register local database schema: [object Object]' )

		} )

	} )

	describe( 'beforeRegisterRoutes', () => {

		it( 'searches, registers types and schemas from the plugin __dirname', () => {

			const { plugin } = createPlugin()
			const mongoose   = {}

			plugin.__dirname = fixturesDirectory

			plugin.beforeRegisterRoutes( mongoose )

			expect( mongoose.typesRegistered ).to.equal( true )
			expect( mongoose.schemasRegistered ).to.equal( true )
			expect( plugin.types ).to.have.lengthOf( 1 )
			expect( plugin.schemas ).to.have.lengthOf( 1 )

		} )

		it( 'throws a TypeError when __dirname is left undefined, as constructed', () => {

			const { plugin } = createPlugin()

			expect( () => plugin.beforeRegisterRoutes( {} ) ).to.throw( TypeError, /must be of type string/ )

		} )

		it.skip( 'BUG - __dirname is undefined in ESM, the plugin can never locate its own folder', () => {

			// Expected : the plugin resolves its own directory (import.meta.dirname) so the
			//            default `types` and `schemas` folders are found without any setup
			// Actual    : AbstractDatabasePlugin sets `this.__dirname = undefined` and nothing
			//             ever assigns it, so `_searchLocalTypes` crashes on `join( undefined, 'types' )`
			const { plugin } = createPlugin()

			plugin.beforeRegisterRoutes( {} )

		} )

	} )

} )