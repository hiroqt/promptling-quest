/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as lib_common from "../lib/common.js";
import type * as lib_gamedata from "../lib/gamedata.js";
import type * as lib_match from "../lib/match.js";
import type * as lib_names from "../lib/names.js";
import type * as lib_ranking from "../lib/ranking.js";
import type * as lib_rules from "../lib/rules.js";
import type * as lobby from "../lobby.js";
import type * as matches from "../matches.js";
import type * as players from "../players.js";
import type * as queue from "../queue.js";
import type * as rooms from "../rooms.js";
import type * as standings from "../standings.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "lib/common": typeof lib_common;
  "lib/gamedata": typeof lib_gamedata;
  "lib/match": typeof lib_match;
  "lib/names": typeof lib_names;
  "lib/ranking": typeof lib_ranking;
  "lib/rules": typeof lib_rules;
  lobby: typeof lobby;
  matches: typeof matches;
  players: typeof players;
  queue: typeof queue;
  rooms: typeof rooms;
  standings: typeof standings;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
