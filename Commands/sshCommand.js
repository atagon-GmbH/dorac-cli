/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {spawn} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors, Log} from "../Helpers/LocalLogger.js";
import {Util} from "../Helpers/Utilities.js";
import chalk from "chalk";

const sshPort = 2222;


function createAskPassHelper(password) {
    let dir = fs.mkdtempSync(path.join(os.tmpdir(), "atagon-ssh-"));
    let isWindows = process.platform === "win32";
    let file = path.join(dir, isWindows ? "askpass.cmd" : "askpass.sh");

    if (isWindows) {
        fs.writeFileSync(file, "@echo off\r\necho %ATAGON_SSH_PASSWORD%\r\n");
    } else {
        fs.writeFileSync(file, "#!/bin/sh\nprintf '%s\\n' \"$ATAGON_SSH_PASSWORD\"\n", {mode: 0o700});
        fs.chmodSync(file, 0o700);
    }

    return {file, dir};
}

function runSSH(args, env) {
    return new Promise((resolve) => {
        let settled = false;

        function done(result) {
            if (settled) return;
            settled = true;
            resolve(result);
        }

        let child;
        try {
            child = spawn("ssh", args, {
                stdio: "inherit",
                env: {...process.env, ...env}
            });
        } catch (error) {
            return done({success: false, error});
        }

        child.on("error", (error) => done({success: false, error}));
        child.on("close", (code, signal) => done({success: code === 0, code, signal}));
    });
}

async function sshCommand(_accessToken, elementId) {
    if (Util.strings.isEmpty(elementId)) {
        return Errors.message("Please provide an element id. Example: cloud ssh app-jaf8sd7f2")
    }

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.use(elementId).info()

    if (result.success === false) {
        return Errors.message(`Failed to get info for ${elementId} with error: ${result?.error ?? "unknown error"}`)
    }

    if (result.type !== "app") {
        return {success: false, error: "You can only SSH into containers."}
    }

    let domain = result.domain
    let sshPassword = result.sshPassword

    if (Util.strings.isEmpty(domain)) {
        return Errors.message(`No domain is configured for ${elementId}, so an SSH session is not possible.`)
    }

    if (Util.strings.isEmpty(sshPassword)) {
        return Errors.message(`SSH is not available for ${elementId}. Only apps expose an SSH endpoint.`)
    }

    let sshUsername = `container-${elementId}`.toLowerCase()
    let target = `${sshUsername}@${domain}`
    let args = [
        "-p", sshPort,
        "-o", "StrictHostKeyChecking=accept-new",
        "-o", "PubkeyAuthentication=no",
        "-o", "PreferredAuthentications=keyboard-interactive,password",
        target
    ]

    let askPass = createAskPassHelper(sshPassword)
    let env = {
        ATAGON_SSH_PASSWORD: sshPassword,
        SSH_ASKPASS: askPass.file,
        SSH_ASKPASS_REQUIRE: "force",
        DISPLAY: process.env.DISPLAY ?? ":0"
    }

    Log.info(chalk.dim(`Connecting to ${target} on port ${sshPort} ...`))

    try {
        let sshResult = await runSSH(args, env)

        if (sshResult.error?.code === "ENOENT") {
            return Errors.message("Could not start ssh. Please make sure an SSH client is installed and available in your PATH.")
        }

        if (!sshResult.success && sshResult.code === 255) {
            Log.info(chalk.yellow(`\nCould not establish the SSH session.`))
            Log.info(chalk.dim(`Command:  ssh ${target} -p ${sshPort}`))
            Log.info(chalk.dim(`Password: ${sshPassword}`))
            return {success: false, error: "SSH connection failed", code: sshResult.code}
        }

        return {success: sshResult.success, code: sshResult.code, signal: sshResult.signal}
    } finally {
        fs.rmSync(askPass.dir, {recursive: true, force: true})
    }
}

export {sshCommand}
