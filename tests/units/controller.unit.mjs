import { expect } from 'chai'
import Mongoose   from 'mongoose'
import { MongooseController } from '../../sources/MongooseController.js'

const flush = () => new Promise( ( resolve ) => setTimeout( resolve, 0 ) )

const schemaName = 'IteeMongodbUnitsModel'

function createCallbackResponse() {

	const calls = []

	return {
		calls,
		response: ( ...args ) => calls.push( args )
	}

}

function queryMock( resolver ) {

	const query = {

		lean: () => query,

		exec: () => Promise.resolve().then( resolver )

	}

	return query

}

describe( 'MongooseControllerUnits', () => {

	before( () => {

		Mongoose.model( schemaName, new Mongoose.Schema( { value: Number } ) )

	} )

	after( () => {

		Mongoose.deleteModel( schemaName )

	} )

	describe( 'constructor', () => {

		it( 'resolves the registered schema through the mongoose driver', () => {

			const controller = new MongooseController( { schemaName } )

			expect( controller.databaseSchema ).to.equal( Mongoose.model( schemaName ) )

		} )

		it( 'throws when the schema name is not registered on the driver', () => {

			expect( () => new MongooseController( { schemaName: 'IteeMongodbUnitsMissingModel' } ) )
				.to.throw( /Schema hasn't been registered/ )

		} )

	} )

	describe( 'databaseSchema', () => {

		it( 'rejects null and undefined with a TypeError', () => {

			const controller = new MongooseController( { schemaName } )

			expect( () => { controller.databaseSchema = null } ).to.throw( TypeError, 'Database schema cannot be null.' )
			expect( () => { controller.databaseSchema = undefined } ).to.throw( TypeError, 'Database schema cannot be undefined.' )

		} )

		it( 'setDatabaseSchema assigns and returns itself for fluency', () => {

			const controller = new MongooseController( { schemaName } )
			const fakeSchema = { fake: true }

			expect( controller.setDatabaseSchema( fakeSchema ) ).to.equal( controller )
			expect( controller.databaseSchema ).to.equal( fakeSchema )

		} )

	} )

	describe( 'promise based CRUD', () => {

		it( '_readOne returns the document through the data branch', async () => {

			const controller = new MongooseController( { schemaName } )
			const document   = { _id: 'abc', value: 42 }

			controller.databaseSchema = {
				findById: () => queryMock( () => document )
			}

			const { calls, response } = createCallbackResponse()

			controller._readOne( 'abc', {}, response )

			await flush()

			expect( calls ).to.deep.equal( [ [ null, document ] ] )

		} )

		it( '_readOne returns not found when the document is null', async () => {

			const controller = new MongooseController( { schemaName } )

			controller.databaseSchema = {
				findById: () => queryMock( () => null )
			}

			const { calls, response } = createCallbackResponse()

			controller._readOne( 'abc', {}, response )

			await flush()

			expect( calls ).to.deep.equal( [ [] ] )

		} )

		it( '_readMany returns the documents when every id is found', async () => {

			const controller = new MongooseController( { schemaName } )
			const documents  = [ { _id: 'a' }, { _id: 'b' } ]

			controller.databaseSchema = {
				find: () => queryMock( () => documents )
			}

			const { calls, response } = createCallbackResponse()

			controller._readMany( [ 'a', 'b' ], {}, response )

			await flush()

			expect( calls ).to.deep.equal( [ [ null, documents ] ] )

		} )

		it( '_readMany returns not found when no document matches', async () => {

			const controller = new MongooseController( { schemaName } )

			controller.databaseSchema = {
				find: () => queryMock( () => [] )
			}

			const { calls, response } = createCallbackResponse()

			controller._readMany( [ 'a' ], {}, response )

			await flush()

			expect( calls ).to.deep.equal( [ [] ] )

		} )

		it( '_readMany returns error and data when some documents are missing', async () => {

			const controller = new MongooseController( { schemaName } )
			const documents  = [ { _id: 'a' } ]

			controller.databaseSchema = {
				find: () => queryMock( () => documents )
			}

			const { calls, response } = createCallbackResponse()

			controller._readMany( [ 'a', 'b' ], {}, response )

			await flush()

			expect( calls ).to.have.lengthOf( 1 )
			expect( calls[ 0 ][ 0 ].title ).to.equal( 'Missing data' )
			expect( calls[ 0 ][ 0 ].message ).to.equal( 'Some requested objects could not be found.' )
			expect( calls[ 0 ][ 1 ] ).to.deep.equal( documents )

		} )

		it( '_readAll returns every document', async () => {

			const controller = new MongooseController( { schemaName } )
			const documents  = [ { _id: 'a' } ]

			controller.databaseSchema = {
				find: () => queryMock( () => documents )
			}

			const { calls, response } = createCallbackResponse()

			controller._readAll( {}, response )

			await flush()

			expect( calls ).to.deep.equal( [ [ null, documents ] ] )

		} )

		it( '_readWhere returns the documents matching the query', async () => {

			const controller = new MongooseController( { schemaName } )
			const documents  = [ { _id: 'a', value: 1 } ]

			controller.databaseSchema = {
				find: () => queryMock( () => documents )
			}

			const { calls, response } = createCallbackResponse()

			controller._readWhere( { value: 1 }, {}, response )

			await flush()

			expect( calls ).to.deep.equal( [ [ null, documents ] ] )

		} )

		it( '_deleteOne returns the deleted document', async () => {

			const controller = new MongooseController( { schemaName } )
			const document   = { _id: 'abc' }

			controller.databaseSchema = {
				findByIdAndDelete: () => Promise.resolve( document )
			}

			const { calls, response } = createCallbackResponse()

			controller._deleteOne( 'abc', response )

			await flush()

			expect( calls ).to.deep.equal( [ [ null, document ] ] )

		} )

		it( '_deleteOne returns the error when the deletion rejects', async () => {

			const controller = new MongooseController( { schemaName } )
			const error      = new Error( 'boom' )

			controller.databaseSchema = {
				findByIdAndDelete: () => Promise.reject( error )
			}

			const { calls, response } = createCallbackResponse()

			controller._deleteOne( 'abc', response )

			await flush()

			expect( calls ).to.deep.equal( [ [ error, null ] ] )

		} )

		it( '_updateOne returns the updated document', async () => {

			const controller = new MongooseController( { schemaName } )
			const document   = { _id: 'abc', value: 43 }

			controller.databaseSchema = {
				findByIdAndUpdate: () => ( { exec: () => Promise.resolve( document ) } )
			}

			const { calls, response } = createCallbackResponse()

			controller._updateOne( 'abc', { value: 43 }, response )

			await flush()

			expect( calls ).to.deep.equal( [ [ null, document ] ] )

		} )

		it( '_updateOne returns the error when the update rejects', async () => {

			const controller = new MongooseController( { schemaName } )
			const error      = new Error( 'boom' )

			controller.databaseSchema = {
				findByIdAndUpdate: () => ( { exec: () => Promise.reject( error ) } )
			}

			const { calls, response } = createCallbackResponse()

			controller._updateOne( 'abc', { value: 43 }, response )

			await flush()

			expect( calls ).to.deep.equal( [ [ error, null ] ] )

		} )

	} )

	describe( 'callback based CRUD with the static return form', () => {

		it( '_deleteAll drops the collection and dispatches the result', () => {

			const controller = new MongooseController( { schemaName } )

			let dropCallback

			controller.databaseSchema = {
				collection: {
					drop: ( callback ) => {

						dropCallback = callback

					}
				}
			}

			const { calls, response } = createCallbackResponse()

			controller._deleteAll( response )

			expect( dropCallback ).to.be.a( 'function' )

			dropCallback( null, { ok: 1 } )

			expect( calls ).to.deep.equal( [ [ null, { ok: 1 } ] ] )

		} )

		it( '_updateAll updates every document and dispatches the result', () => {

			const controller = new MongooseController( { schemaName } )

			let updateArgs

			controller.databaseSchema = {
				update: ( ...args ) => {

					updateArgs = args

				}
			}

			const { calls, response } = createCallbackResponse()

			controller._updateAll( { value: 43 }, response )

			expect( updateArgs[ 0 ] ).to.deep.equal( {} )
			expect( updateArgs[ 1 ] ).to.deep.equal( { value: 43 } )
			expect( updateArgs[ 2 ] ).to.deep.equal( { multi: true } )
			expect( updateArgs[ 3 ] ).to.be.a( 'function' )

			updateArgs[ 3 ]( null, [ { value: 43 } ] )

			expect( calls ).to.deep.equal( [ [ null, [ { value: 43 } ] ] ] )

		} )

		it( '_updateMany updates the documents matching the ids', () => {

			const controller = new MongooseController( { schemaName } )

			let updateArgs

			controller.databaseSchema = {
				update: ( ...args ) => {

					updateArgs = args

				}
			}

			const { calls, response } = createCallbackResponse()

			controller._updateMany( [ 'a', 'b' ], { value: 43 }, response )

			expect( updateArgs[ 0 ] ).to.deep.equal( { _id: { $in: [ 'a', 'b' ] } } )
			expect( updateArgs[ 2 ] ).to.deep.equal( { multi: true } )

			updateArgs[ 3 ]( null, [ { value: 43 } ] )

			expect( calls ).to.deep.equal( [ [ null, [ { value: 43 } ] ] ] )

		} )

		it( '_updateWhere updates the documents matching the query', () => {

			const controller = new MongooseController( { schemaName } )
			const error      = new Error( 'boom' )

			let updateArgs

			controller.databaseSchema = {
				update: ( ...args ) => {

					updateArgs = args

				}
			}

			const { calls, response } = createCallbackResponse()

			controller._updateWhere( { value: 1 }, { value: 43 }, response )

			expect( updateArgs[ 0 ] ).to.deep.equal( { value: 1 } )
			expect( updateArgs[ 1 ] ).to.deep.equal( { value: 43 } )
			expect( updateArgs[ 2 ] ).to.deep.equal( { multi: true } )

			updateArgs[ 3 ]( error )

			expect( calls ).to.deep.equal( [ [ error, null ] ] )

		} )

	} )

	describe( 'callback based CRUD with the broken instance return form', () => {

		it( '_createOne throws TypeError because this.return is not a function', () => {

			const controller = new MongooseController( { schemaName } )

			let createCalled = false

			controller.databaseSchema = {
				create: () => {

					createCalled = true

				}
			}

			expect( () => controller._createOne( { value: 1 }, () => {} ) ).to.throw( TypeError, /this\.return is not a function/ )
			expect( createCalled ).to.equal( false )

		} )

		it( '_createMany throws TypeError because this.return is not a function', () => {

			const controller = new MongooseController( { schemaName } )

			let createCalled = false

			controller.databaseSchema = {
				create: () => {

					createCalled = true

				}
			}

			expect( () => controller._createMany( [ { value: 1 } ], () => {} ) ).to.throw( TypeError, /this\.return is not a function/ )
			expect( createCalled ).to.equal( false )

		} )

		it( '_deleteMany throws TypeError because this.return is not a function', () => {

			const controller = new MongooseController( { schemaName } )

			let deleteManyCalled = false

			controller.databaseSchema = {
				deleteMany: () => {

					deleteManyCalled = true

				}
			}

			expect( () => controller._deleteMany( [ 'a' ], () => {} ) ).to.throw( TypeError, /this\.return is not a function/ )
			expect( deleteManyCalled ).to.equal( false )

		} )

		it( '_deleteWhere throws TypeError because this.return is not a function', () => {

			const controller = new MongooseController( { schemaName } )

			let deleteManyCalled = false

			controller.databaseSchema = {
				deleteMany: () => {

					deleteManyCalled = true

				}
			}

			expect( () => controller._deleteWhere( { value: 1 }, () => {} ) ).to.throw( TypeError, /this\.return is not a function/ )
			expect( deleteManyCalled ).to.equal( false )

		} )

		it.skip( 'BUG - the callback CRUD overrides mix instance and static return forms', () => {

			// Expected : every CRUD override dispatches through the same form
			// Actual    : `return` is static only on AbstractResponder, so `this.return( response )`
			//             (used by _createOne, _createMany, _deleteMany and _deleteWhere) throws
			//             "this.return is not a function" before reaching the schema, while
			//             _deleteAll, _updateAll, _updateMany and _updateWhere use the working
			//             `MongooseController.return( response )` static form
			const controller = new MongooseController( { schemaName } )

			controller.databaseSchema = { create: () => {} }

			controller._createOne( { value: 1 }, () => {} )

		} )

	} )

} )