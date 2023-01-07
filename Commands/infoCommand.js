/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {setupAuth} from "../Helpers/LoginHelper.js";
import {Util} from "../Helpers/Utilities.js";
import {Errors} from "../Helpers/LocalLogger.js";
import chalk from "chalk";

async function infoCommand(_accessToken, elementId) {
    if (Util.strings.isEmpty(elementId)) {
        return Errors.message("Please provide an element id. Example: cloud info container-html-test-qja1m4yq6")
    }

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.use(elementId).info()

    if (result.success === false) {
        return Errors.message(`Failed to get info for ${elementId} with error: ${result?.error ?? "unknown error"}`)
    }

    let keys = Object.keys(result)
    let width = Math.max(...keys.map(key => key.length))

    console.log(chalk.cyan(`Info: ${elementId}`))
    for (const key of keys) {
        let value = result[key]
        console.log(`${key.padEnd(width)}  ${typeof value === "object" ? JSON.stringify(value) : value}`)
    }

    return {success: true, result: result}
}

export {infoCommand}
