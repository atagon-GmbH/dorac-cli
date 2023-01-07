/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import fs from "fs";
import path from "path";
import {dump} from 'js-yaml'
import chalk from "chalk";
import {Util} from "../Helpers/Utilities.js";
import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors, Log} from "../Helpers/LocalLogger.js";
import {frontendURL} from "atagon-cloud-sdk";

const fs2 = fs.promises;
const rootPath = process.cwd();

async function initCommand(_accessToken, name, options = {}) {
    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let templateFilePath = path.join(rootPath, "template.yaml")
    if (fs.existsSync(templateFilePath)) {
        return Errors.message(`Existing project file detected to make changes edit the template.yaml file. (templateFilePath: ${templateFilePath})`)
    }

    let ignoredFolders = ["temp/", "node_modules/", ".next/", ".venv/"]
    let files = (await fs2.readdir(rootPath, {recursive: true}))
        .filter(file => !ignoredFolders.some(folder => file.includes(folder)))

    let resources = {}
    let nameOverride = options.name || name
    let toSource = basePath => "./" + basePath.replace(/[\\/]+$/, "")

    async function readJson(filePath) {
        try {
            return JSON.parse(await fs2.readFile(filePath, "utf8") || "{}")
        } catch (err) {
            Errors.message(`Invalid JSON at ${filePath}, skipping. ${err.message}`)
        }
    }

    async function inspectApp(basePath, candidates) {
        let startFile = options.startfile || candidates.find(file => files.includes(path.join(basePath, file))) || candidates[0]
        let startFileKey = path.join(rootPath, basePath, startFile)

        if (!fs.existsSync(startFileKey)) {
            Errors.message(`The start file was not found. (basePath: ${basePath}, startFileKey: ${startFileKey})`)
            return null
        }

        let content = (await fs2.readFile(startFileKey, "utf8")).toLowerCase()
        let httpPort = [...content.matchAll(/port([abc= \d]*)/gm)]
            .map(match => Number.parseInt(match[1].replace(/\D/g, ""), 10))
            .find(port => port >= 0 && port < 65535) ?? 80

        return {startFile, httpPort}
    }

    function addResource(detectedName, resource) {
        let resourceName = nameOverride || detectedName || Util.unique.animalName()

        if (options.runtime) resource.type = options.runtime
        if (options.source) resource.source = options.source
        if (options.region) resource.region = options.region

        resources[resourceName] = resource
        Log.info(`App detected: ${resourceName} | Type: ${resource.type}`)
    }

    for (let file of files.filter(file => file.endsWith("package.json"))) {
        let basePath = file.replace("package.json", "")
        let packageFile = await readJson(path.join(rootPath, file))
        if (!packageFile) continue

        let start = await inspectApp(basePath, ["index.js", "main.js", "server.js"])
        if (!start) continue

        let dependencies = Object.keys(packageFile.dependencies ?? {})
        let type = dependencies.includes("next") ? "next.js"
            : dependencies.includes("react") ? "react"
            : dependencies.includes("vue") ? "vue.js"
            : "nodejs:20"

        addResource(packageFile.name, {type, source: toSource(basePath), ...start})
    }

    for (let file of files.filter(file => file.endsWith("requirements.txt"))) {
        let basePath = file.replace("requirements.txt", "")
        let folderName = basePath.split("/").filter(Boolean).pop()

        let start = await inspectApp(basePath, ["app.py", "main.py", "wsgi.py"])
        if (start) addResource(folderName, {type: "python:3", source: toSource(basePath), ...start})
    }

    for (let file of files.filter(file => file.endsWith("index.html"))) {
        let basePath = file.replace("index.html", "")
        addResource(null, {type: "html", source: toSource(basePath)})
    }

    let newTemplate = {
        Version: "2.3",
        Cluster: "dorca.dev",
        Resources: resources,
    }

    try {
        let yamlString = `# yaml-language-server: $schema: ${frontendURL}/schema.json\n` + dump(newTemplate)

        await fs2.writeFile('./template.yaml', yamlString);
        Log.info(`Created new template.yaml file in current directory. Check if it is configured to your liking.`);
        Log.info(`Now you can deploy our code using the ${chalk.black.bgYellow('cloud deploy')} command.`);
        return {success: true}
    } catch (err) {
        return Errors.message(`Unexpected error while creating template file, please try to create it manually. Sorry...`, null, err);
    }
}

export {initCommand}
