/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors, Log} from "../Helpers/LocalLogger.js";
import {Util} from "../Helpers/Utilities.js";


async function removeCommand(_accessToken, appIndexKey = "appIndexKey") {
    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    if (appIndexKey === "none" || Util.strings.isEmpty(appIndexKey)) {
        Log.info("Please select id to delete.")
        return {success: true}
    }

    let result = await setupRes.cloud.use(appIndexKey).remove()
    if (!result.success) {
        return Errors.message(`Failed to remove ${appIndexKey} with error: ${result?.error}`)
    }

    Log.info(`Successfully removed ${appIndexKey}`)
    return {success: true}

}

export {removeCommand}


