"use strict";var e=require("@itee/database"),t=require("@itee/validators"),r=require("mongoose"),a=require("@itee/utils"),s=require("node:fs"),n=require("node:path"),i=require("node:module"),o="undefined"!=typeof document?document.currentScript:null;function c(e){return e&&e.__esModule?e:{default:e}}var h=c(r);
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @class MongooseController
 * @classdesc The MongooseController is the base class to perform CRUD operations on the database
 */class d extends e.TAbstractDataController{constructor(e={}){const t={schemaName:"",...e,driver:h.default};super(t),this.databaseSchema=this._driver.model(t.schemaName)}get databaseSchema(){return this._databaseSchema}set databaseSchema(e){if(t.isNull(e))throw new TypeError("Database schema cannot be null.");if(t.isUndefined(e))throw new TypeError("Database schema cannot be undefined.");this._databaseSchema=e}setDatabaseSchema(e){return this.databaseSchema=e,this}_createMany(e,t){super._createMany(e,t),this._databaseSchema.create(e,this.return(t))}_createOne(e,t){super._createOne(e,t),this._databaseSchema.create(e,this.return(t))}_deleteAll(e){super._deleteAll(e),this._databaseSchema.collection.drop(d.return(e))}_deleteMany(e,t){super._deleteMany(e,t),this._databaseSchema.deleteMany({_id:{$in:e}},this.return(t))}_deleteOne(e,t){super._deleteOne(e,t),this._databaseSchema.findByIdAndDelete(e).then(e=>d.returnData(e,t)).catch(e=>d.returnError(e,t))}_deleteWhere(e,t){super._deleteWhere(e,t),this._databaseSchema.deleteMany(e,this.return(t))}_readAll(e,t){super._readAll(e,t),this._databaseSchema.find({},e).lean().exec().then(e=>d.returnData(e,t)).catch(e=>d.returnError(e,t))}_readMany(e,r,a){super._readMany(e,r,a),this._databaseSchema.find({_id:{$in:e}},r).lean().exec().then(r=>{t.isNull(r)||t.isEmptyArray(r)?d.returnNotFound(a):e.length!==r.length?d.returnErrorAndData({title:"Missing data",message:"Some requested objects could not be found."},r,a):d.returnData(r,a)}).catch(e=>d.returnError(e,a))}_readOne(e,r,a){super._readOne(e,r,a),this._databaseSchema.findById(e,r).lean().exec().then(e=>{t.isNull(e)?d.returnNotFound(a):d.returnData(e,a)}).catch(e=>d.returnError(e,a))}_readWhere(e,t,r){super._readWhere(e,t,r),this._databaseSchema.find(e,t).lean().exec().then(e=>d.returnData(e,r)).catch(e=>d.returnError(e,r))}_updateAll(e,t){super._updateAll(e,t),this._databaseSchema.update({},e,{multi:!0},d.return(t))}_updateMany(e,t,r){super._updateMany(e,t,r),this._databaseSchema.update({_id:{$in:e}},t,{multi:!0},d.return(r))}_updateOne(e,t,r){super._updateOne(e,t,r),this._databaseSchema.findByIdAndUpdate(e,t).exec().then(e=>d.returnData(e,r)).catch(e=>d.returnError(e,r))}_updateWhere(e,t,r){super._updateWhere(e,t,r),this._databaseSchema.update(e,t,{multi:!0},d.return(r))}}
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @module sources/cores/functions/isFunction
 * @desc Export function to validate if a value is a function or not
 * @example
 *
 * import { isFunction } from 'itee-validators'
 *
 * if( isFunction( value ) ) {
 *     //...
 * } else {
 *     //...
 * }
 *
 */function u(e){return"function"==typeof e}
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @module sources/file-system/paths/isValidPath
 * @description Export function to validate if a value is a valid path
 *
 * @requires {@link module: [fs]{@link https://nodejs.org/api/fs.html}}
 *
 * @example
 *
 * import { isValidPath } from 'itee-validators'
 *
 * if( isValidPath( value ) ) {
 *     //...
 * } else {
 *     //...
 * }
 *
 */function l(e){return!
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @module sources/cores/strings/isString
 * @desc Export function to validate if a value is a string
 * @example
 *
 * import { isString } from 'itee-validators'
 *
 * if( isString( value ) ) {
 *     //...
 * } else {
 *     //...
 * }
 *
 */
function(e){return"string"==typeof e||e instanceof String}(e)}
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @module sources/cores/voids/isDefined
 * @desc Export function to validate if a value is a defined or not
 * @example
 *
 * import { isDefined } from 'itee-validators'
 *
 * if( isDefined( value ) ) {
 *     //...
 * } else {
 *     //...
 * }
 *
 */function p(e){return null!=e}
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @module sources/file-system/directories/isDirectoryPath
 * @description Export function to validate if a value is a directories path
 *
 * @requires {@link module: [fs]{@link https://nodejs.org/api/fs.html}}
 *
 * @example
 *
 * import { isDirectoryPath } from 'itee-validators'
 *
 * if( isDirectoryPath( value ) ) {
 *     //...
 * } else {
 *     //...
 * }
 *
 */
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @module sources/file-system/directories/isValidDirectoryPath
 * @description Export function to validate if a value is a valid directory path
 * @example
 *
 * import { isValidDirectoryPath } from 'itee-validators'
 *
 * if( isValidDirectoryPath( value ) ) {
 *     //...
 * } else {
 *     //...
 * }
 *
 */
function _(e){return function(e){return s.existsSync(e)}(e)&&function(e){if(l(e)&&!(e instanceof Buffer)&&!(e instanceof URL))return!1;const t=s.statSync(e,{throwIfNoEntry:!1});return p(t)&&t.isDirectory()}(e)}function f(e){return!_(e)}
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @module sources/file-system/files/isFilePath
 * @description Export function to validate if a value is a file path
 *
 * @requires {@link module: [fs]{@link https://nodejs.org/api/fs.html}}
 *
 * @example
 *
 * import { isFilePath } from 'itee-validators'
 *
 * if( isFilePath( value ) ) {
 *     //...
 * } else {
 *     //...
 * }
 *
 */
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @module sources/file-system/files/isEmptyFile
 * @description Export function to validate if a value is an empty file
 *
 * @requires {@link module: [fs]{@link https://nodejs.org/api/fs.html}}
 *
 * @example
 *
 * import { isEmptyFile } from 'itee-validators'
 *
 * if( isEmptyFile( value ) ) {
 *     //...
 * } else {
 *     //...
 * }
 *
 */
function m(e,t=0){return(!l(e)||e instanceof Buffer||e instanceof URL)&&(function(e){if(l(e)&&!(e instanceof Buffer)&&!(e instanceof URL))return!1;const t=s.statSync(e,{throwIfNoEntry:!1});return p(t)&&t.isFile()}(e)&&s.statSync(e).size<=t)}
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @file Todo
 *
 * @example Todo
 *
 */const g=i.createRequire("undefined"==typeof document?require("url").pathToFileURL(__filename).href:o&&"SCRIPT"===o.tagName.toUpperCase()&&o.src||new URL("mongodb.min.cjs",document.baseURI).href);class b extends e.TAbstractDatabasePlugin{constructor(e={}){const t={types:[],schemas:[],...e};super(t),this.types=t.types,this.schemas=t.schemas}get schemas(){return this._schemas}set schemas(e){this._schemas=e}get types(){return this._types}set types(e){this._types=e}addSchema(e){return this._schemas.push(e),this}addType(e){return this._types.push(e),this}beforeRegisterRoutes(e){super.beforeRegisterRoutes(e),this._searchLocalTypes(),this._registerTypes(e),this._searchLocalSchemas(),this._registerSchemas(e)}_searchLocalTypes(){const e=n.join(this.__dirname,"types");if(f(e))return void this.logger.warn(`Unable to find "types" folder for path "${e}"`);this.logger.log(`Add types from: ${e}`);const t=a.getFilesPathsUnder(e);let r,s="";for(let e=0,a=t.length;e<a;e++)s=t[e],r=g(s),this._types.push(r)}_registerTypes(e){for(let t of this._types)this.logger.log(`Register type: ${t.name}`),t(e)}_searchLocalSchemas(){const e=n.join(this.__dirname,"schemas");if(f(e))return void this.logger.warn(`Unable to find "schemas" folder for path "${e}"`);this.logger.log(`Add schemas from: ${e}`);const t=a.getFilesPathsUnder(e);let r,s="";for(let e=0,a=t.length;e<a;e++)s=t[e],m(s)?this.logger.warn(`Skip empty local database schema: ${s}`):(r=g(s),this._schemas.push(r))}_registerSchemas(e){for(let t of this._schemas)this.logger.log(`Register schema: ${t.name}`),u(t.registerModelTo)?t.registerModelTo(e):u(t)?t(e):this.logger.error(`Unable to register local database schema: ${t}`)}}
/**
 * @author [Tristan Valcke]{@link https://github.com/Itee}
 * @license [BSD-3-Clause]{@link https://opensource.org/licenses/BSD-3-Clause}
 *
 * @file Todo
 *
 * @example Todo
 *
 */class y extends e.TAbstractDatabase{constructor(e={}){const t={databaseUrl:"",databaseOptions:{useNewUrlParser:!0,useUnifiedTopology:!0},...e,driver:h.default};super(t),this.databaseUrl=t.databaseUrl,this.databaseOptions=t.databaseOptions}close(e){this._driver.connection.close(e)}connect(){this._driver.connect(this.databaseUrl,this.databaseOptions).then(e=>{this.logger.log(e)}).then(()=>{const e=this.databaseUrl.match(/:(\w*)@/g),t=e?this.databaseUrl.replace(e[0],":*******@"):this.databaseUrl;this.logger.log(`MongoDB at ${t} is connected !`)}).catch(e=>{this.logger.error(e)})}init(){super.init()}on(e,t){-1!==["connecting","connected","open","disconnecting","disconnected","reconnected","close","error"].indexOf(e)&&this._driver.connection.on(e,t)}}exports.MongoDBDatabase=y,exports.MongoDBPlugin=b,exports.MongooseController=d;
