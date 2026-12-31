'use strict'

/**
 * Fake type module used by the MongoDBPlugin unit tests.
 * `_searchLocalTypes` requires this file through createRequire and `_registerTypes`
 * then calls the exported function with the given driver.
 */

module.exports = function FakeType( mongoose ) {

	mongoose.typesRegistered = true

}