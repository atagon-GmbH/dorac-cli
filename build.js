#!/usr/bin/env node

/*
 * Copyright (c) 2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {exec, spawnSync} from "node:child_process";
import {chmodSync, cpSync, existsSync, mkdirSync, readdirSync, realpathSync, rmSync} from "node:fs";
import {basename, dirname, join, sep} from "node:path";
import {fileURLToPath} from "node:url";
import {promisify} from "node:util";

const execAsync = promisify(exec);

const root = dirname(fileURLToPath(import.meta.url));
const entry = join(root, "cli.js");
const outDir = join(root, "dist");
const binName = "cloud";

const arch = process.arch === "x64" ? "x64" : process.arch === "arm64" ? "arm64" : null;
if (!arch) {
    console.error(`Unsupported architecture: ${process.arch}`);
    process.exit(1);
}

const platformTargets = {
    darwin: `bun-darwin-${arch}`,
    linux: `bun-linux-${arch}`,
    win32: `bun-windows-x64`,
};


const platformTarget = platformTargets[process.platform];

if (!platformTarget) {
    console.error(`Unsupported platform: ${process.platform}`);
    process.exit(1);
}

const targets = [
    {target: "bun-linux-x64", outfile: `${binName}-linux-x64`},
    {target: "bun-linux-arm64", outfile: `${binName}-linux-arm64`},
    {target: "bun-darwin-x64", outfile: `${binName}-darwin-x64`},
    {target: "bun-darwin-arm64", outfile: `${binName}-darwin-arm64`},
    {target: "bun-windows-x64", outfile: `${binName}-windows-x64.exe`},
];

const selected = targets

const sdkInstalled = join(root, "node_modules/atagon-cloud-sdk");
if (existsSync(sdkInstalled)) {
    const sdkSource = realpathSync(join(root, "../sdk"));
    const sdkTarget = realpathSync(sdkInstalled);
    if (sdkSource !== sdkTarget) {
        console.log(`==> Syncing SDK ${sdkSource} -> ${sdkTarget}`);
        rmSync(sdkTarget, {recursive: true, force: true});
        cpSync(sdkSource, sdkTarget, {
            recursive: true,
            filter: (p) => !p.includes(`${sep}node_modules`) && !p.includes(`${sep}.git`),
        });
    }
}

mkdirSync(outDir, {recursive: true});
for (const {outfile} of selected) {
    const p = join(outDir, outfile);
    if (existsSync(p)) rmSync(p);
}

for (const {target, outfile} of selected) {
    console.log(`==> Building ${outfile}`);
    const res = spawnSync("bun", ["build", "--compile", "--minify", "--bytecode", "--verbose", "--format=esm", "--production", "--sourcemap=none", `--target=${target}`, entry, `--outfile=${join(outDir, outfile)}`], {
        stdio: "inherit",
        cwd: root,
    });
    if (res.status !== 0) {
        console.error(`Build failed for ${outfile}`);
        process.exit(res.status ?? 1);
    }
}

for (const f of readdirSync(outDir)) {
    if (f.startsWith(binName) && !f.endsWith(".exe")) chmodSync(join(outDir, f), 0o755);
}

const macSigningIdentity = "Developer ID Application: atagon GmbH (3B4YCYTQPH)";
const jsignStorepass = "452830";
const jsignAlias = "X.509 Certificate for PIV Authentication";

let notaryTeamId = "3B4YCYTQPH"
let notaryAppleId = "ltschaftary@atagon.com"
let notaryPassword = "bjwb-ccsh-aacd-ydjg"


function run(cmd, args) {
    const res = spawnSync(cmd, args, {stdio: "inherit", cwd: root});
    return res.status ?? 1;
}

for (const {outfile} of selected) {
    const p = join(outDir, outfile);
    if (!existsSync(p)) continue;

    if (outfile.endsWith(".exe")) {
        console.log(`==> Signing ${outfile} with jsign/YubiKey`);
        if (run("jsign", ["--storetype", "YUBIKEY", "--storepass", jsignStorepass, "--alias", jsignAlias, p]) !== 0) {
            console.error(`Signing failed for ${outfile}`);
            process.exit(1);
        }
    } else if (outfile.startsWith(`${binName}-darwin`) && process.platform === "darwin") {
        console.log(`==> Signing ${outfile} with codesign`);
        if (run("codesign", ["--force", "--options", "runtime", "--timestamp", "--sign", macSigningIdentity, p]) !== 0) {
            console.error(`Signing failed for ${outfile}`);
            process.exit(1);
        }
        run("codesign", ["--verify", "--strict", "--verbose=1", p]);

        // Create a ZIP containing the signed executable.
        const zip = join(outDir, `${outfile}.zip`);

        console.log(`==> Creating ${zip}`);

        if (
            run("ditto", [
                "-c",
                "-k",
                "--keepParent",
                p,
                zip,
            ]) !== 0
        ) {
            console.error(`Failed to create ZIP for ${outfile}`);
            process.exit(1);
        }

        console.log(`==> Notarizing ${outfile}`);

        if (
            run("xcrun", [
                "notarytool",
                "submit",
                zip,
                "--apple-id",
                notaryAppleId,
                "--team-id",
                notaryTeamId,
                "--password",
                notaryPassword,
                "--wait",
            ]) !== 0
        ) {
            console.error(`Notarization failed for ${outfile}`);
            process.exit(1);
        }

        console.log(`==> Notarization accepted for ${outfile}`);

        // Remove the temporary ZIP.
        // rmSync(zip, {force: true});

    }
}

console.log(`==> Verifying signatures`);

async function verifyWindowsSignature(filePath) {
    console.log(`  Checking Windows signature for: ${basename(filePath)}`);

    try {
        const command = `osslsigncode verify "${filePath}"`;
        const {stdout, stderr} = await execAsync(command);
        const output = stdout + stderr;

        // Check for successful verification indicators
        if (output.includes('Signature verification: ok') ||
            output.includes('Signer certificate OK') ||
            output.includes('Signature successfully verified')) {
            console.log(`  ✓ Windows signature valid for: ${basename(filePath)}`);
            return true;
        } else {
            console.error(`  ✗ Windows signature invalid for: ${basename(filePath)}`);
            console.error(`    Output: ${output.substring(0, 500)}...`);
            return false;
        }
    } catch (error) {
        const output = (error.stdout || '') + (error.stderr || '') + (error.message || '');
        console.error(`  ✗ Windows signature check failed for: ${basename(filePath)}`);
        console.error(`    Error: ${output.substring(0, 500)}...`);
        return false;
    }
}

async function verifyMacSignature(filePath) {
    console.log(`  Checking macOS signature for: ${basename(filePath)}`);

    try {
        // Check codesign
        const codesignCommand = `codesign --verify --deep --strict --verbose=4 "${filePath}"`;
        const {stdout: codesignStdout, stderr: codesignStderr} = await execAsync(codesignCommand);
        const codesignOutput = codesignStdout + codesignStderr;
        console.log(codesignOutput);

        // Check notarization
        const notarizationCommand = `codesign -vvvv -R="notarized" --check-notarization "${filePath}"`;
        const {stdout: notarizationStdout, stderr: notarizationStderr} = await execAsync(notarizationCommand);
        const notarizationOutput = notarizationStdout + notarizationStderr;
        console.log(notarizationOutput);
        console.log(`  ✓ Mac signature and notarization valid for: ${basename(filePath)}`);
        return true;

    } catch (error) {
        console.error(`  ✗ Mac signature check failed for: ${basename(filePath)}`);
        if (error.stderr) {
            console.error(`    Error: ${error.stderr.substring(0, 300)}...`);
        }
        return false;
    }
}

const results = [];
for (const {outfile} of selected) {
    const p = join(outDir, outfile);
    if (!existsSync(p)) continue;

    if (outfile.endsWith(".exe")) {
        results.push(await verifyWindowsSignature(p));
    } else if (outfile.startsWith(`${binName}-darwin`)) {
        results.push(await verifyMacSignature(p));
    }
}

if (results.includes(false)) {
    console.error(`==> Signature verification failed`);
    process.exit(1);
}

console.log(`==> Done. Artifacts in ${outDir}/`);