'use strict'

/**
 * Fake schema module used by the MongoDBPlugin unit tests.
 * `_searchLocalSchemas` requires this file through createRequire and `_registerSchemas`
 * then calls `registerModelTo` with the given driver.
 */

module.exports = {

	name: 'FakeSchema',

	registerModelTo( mongoose ) {

		mongoose.schemasRegistered = true

	}

}