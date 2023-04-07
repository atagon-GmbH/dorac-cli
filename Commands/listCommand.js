/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {createTable, withTitel} from "../Helpers/Utilities.js";
import {setupAuth} from "../Helpers/LoginHelper.js";


async function listCommand(_accessToken) {
    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let allResources = await setupRes.cloud.list()

    const table = createTable(allResources.items, ["indexKey", "name", "domain", "status", "lastChanged"]);

    console.log(withTitel('All Elements in your account', table))

    return {success: true}
}

export {listCommand}