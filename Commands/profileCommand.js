/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors} from "../Helpers/LocalLogger.js";
import chalk from "chalk";

async function profileCommand(_accessToken) {
    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.getProfile()

    if (result.success === false) {
        return Errors.message(`Failed to get the current session: ${result?.error}`)
    }

    console.log(chalk.cyan("Current session"))
    for (const [key, value] of Object.entries(result)) {
        if (key === "success") continue
        console.log(`${key}: ${value ?? ""}`)
    }

    return {success: true, result: result}
}

export {profileCommand}
