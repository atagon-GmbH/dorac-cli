/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors} from "../Helpers/LocalLogger.js";
import {resolveElementLogs, Util} from "../Helpers/Utilities.js";
import chalk from "chalk";

async function logsCommand(_accessToken, elementIndexKey, command) {
    if (Util.strings.isEmpty(elementIndexKey)) {
        command.outputHelp();
        return {success: false}
    }


    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let cloud = setupRes.cloud
    let result = await cloud.use(elementIndexKey).getLogs()

    if (!result.success) {
        return Errors.message(`Failed to get logs for element. (elementIndexKey: ${elementIndexKey}, error: ${result?.error})`)
    }

    console.log('\n' + chalk.cyan('╭──────────────────────────────────────────────────╮'));
    console.log(chalk.cyan('│ 📋 Logs for: ') + elementIndexKey.padEnd(35) + chalk.cyan(' │'));
    console.log(chalk.cyan('╰──────────────────────────────────────────────────╯\n'));

    if (!result.logs || result.logs.length === 0) {
        console.log(`  ${chalk.yellow('No logs recorded for this element.')}`);
    } else {
        const lines = await resolveElementLogs(cloud, result.logs);
        for (const line of lines) {
            console.log(line);
        }
    }

    console.log(`\n${chalk.green('✓ Finished outputting logs for:')} ${elementIndexKey}\n`);
    return {success: true}
}

export {logsCommand}
