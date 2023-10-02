/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import fs from "node:fs";
import path from "node:path";
import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors} from "../Helpers/LocalLogger.js";
import {createTable, theme, Util, withTitel} from "../Helpers/Utilities.js";


async function secretsAddCommand(_accessToken, name, value) {
    if (Util.strings.isEmpty(name)) {
        return Errors.message("Please provide a secret name. Example: cloud secrets add DB_PASSWORD super-secret")
    }

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.addSecret(name, value)
    if (result.success === false) {
        return Errors.message(`Failed to add secret ${name}: ${result?.error ?? "unknown error"}`)
    }

    console.log(`${theme.success("✔")} Saved secret ${theme.secondary(name)}`)
    return {success: true}
}

async function secretsRemoveCommand(_accessToken, name) {
    if (Util.strings.isEmpty(name)) {
        return Errors.message("Please provide a secret name. Example: cloud secrets remove DB_PASSWORD")
    }

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.removeSecret(name)
    if (result.success === false) {
        return Errors.message(`Failed to remove secret ${name}: ${result?.error ?? "unknown error"}`)
    }

    console.log(`${theme.success("✔")} Removed secret ${theme.secondary(name)}`)
    return {success: true}
}

async function secretsListCommand(_accessToken) {
    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.listSecrets()
    if (result.success === false) {
        return Errors.message(`Failed to list secrets: ${result?.error ?? "unknown error"}`)
    }

    let secrets = result.results ?? []
    if (secrets.length === 0) {
        console.log(theme.dim("No secrets found."))
        return {success: true, secrets}
    }

    console.log(withTitel('Secrets in your account', createTable(secrets, ["name", "indexKey"])))
    return {success: true, secrets}
}

async function secretsImportCommand(_accessToken, file, name) {
    if (Util.strings.isEmpty(file)) {
        return Errors.message("Please provide a .env file path. Example: cloud secrets import .env")
    }

    function parseEnvFile(content) {
        return content.split(/\r?\n/)
            .map(line => line.trim().replace(/^export\s+/, ""))
            .filter(line => line && !line.startsWith("#") && line.includes("="))
            .map(line => {
                let separator = line.indexOf("=")
                return {name: line.slice(0, separator).trim(), value: line.slice(separator + 1).trim()}
            })
    }

    let filePath = path.resolve(process.cwd(), file)
    if (!fs.existsSync(filePath)) {
        return Errors.message(`The .env file was not found. (filePath: ${filePath})`)
    }

    let fileContent = fs.readFileSync(filePath, "utf8")
    let variables = parseEnvFile(fileContent)
    if (variables.length === 0) return Errors.message(`No variables were found in the .env file. (filePath: ${filePath})`)

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let imported = []
    let failed = []

    for (let variable of variables) {
        let secretName = Util.strings.isEmpty(name) ? variable.name : `${name}_${variable.name}`
        let result = await setupRes.cloud.addSecret(secretName, variable.value)

        if (result.success === false) {
            failed.push(secretName)
            console.log(`${theme.error("✗")} ${theme.secondary(secretName)}`)
        } else {
            imported.push(secretName)
            console.log(`${theme.success("✔")} Imported ${theme.secondary(secretName)}`)
        }
    }

    console.log(theme.dim(`Imported ${imported.length} secret(s), ${failed.length} failed.`))
    return {success: failed.length === 0, imported, failed}
}

export {
    secretsAddCommand,
    secretsRemoveCommand,
    secretsListCommand,
    secretsImportCommand
}
