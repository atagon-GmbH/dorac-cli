/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {JSON_SCHEMA, load} from 'js-yaml'
import fs from "fs";
import path from "path";
import {frontendURL} from "atagon-cloud-sdk";
import {now, playSound, printBuildSummary, printWithSpinner, theme, Util} from "../Helpers/Utilities.js";
import ora from "ora";
import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors} from "../Helpers/LocalLogger.js";
import Log from "../Helpers/Log.js";

const rootPath = process.cwd();


async function deployCommand(_accessToken, templateFileName = '/template.yaml') {

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let startTime = now()


    let cloud = setupRes.cloud

    Log.info("Starting Build from CLI")

    let parsedTemplate = await getTemplate(templateFileName)
    if (!parsedTemplate.success) return parsedTemplate

    let template = parsedTemplate.parsedTemplate

    Log.info(`Using template file: ${templateFileName}`)

    let allResources = template?.Resources ?? {}
    let resourceNames = Object.keys(allResources)
    let resourcesLength = resourceNames.length

    Log.info(`Detected ${resourcesLength}x Resources`)

    Log.info("Start building...")

    const buildSpinner = ora({
        text: theme.secondary('Initializing build...'),
        spinner: 'dots',
        color: 'magenta'
    }).start();

    const out = (...args) => printWithSpinner(buildSpinner, ...args);

    Log.onChange((newMessage) => {
        out(newMessage)
    })

    for (const [index, resourceName] of resourceNames.entries()) {
        let resource = allResources[resourceName]
        let deploymentId = Util.unique.newGlobalId()

        buildSpinner.text = theme.secondary(`Deploying resource ${theme.primary(resourceName)} [${index + 1}/${resourcesLength}]`);

        out(`Step: ${index + 1} / ${resourcesLength} starting Deployment`)

        let logSub = cloud.use(deploymentId).onLogChange((logs) => {
            if (logs.success) {
                for (const entry of logs.logs ?? []) {
                    const indent = '  '.repeat(entry?.depth ?? 0)
                    const marker = entry?.subElement ? theme.primary(`📂 ${entry.subElement}`) : theme.dim(entry?.log ?? '')
                    out(`  ${theme.dim('│')} ${indent}${marker}`);
                }
            } else {
                out(`  ${theme.error('✗ Failed to fetch logs')}`);
            }
        })

        let result = await cloud.deploy({
            deploymentId: deploymentId,
            name: resourceName,
            ...resource
        })

        out(`See Live log: ${frontendURL}/d/${deploymentId}`)

        await logSub.reFetch()
        logSub.unsubscribe()

        printBuildSummary(result, resourceName)

        if (result.success) {
            playSound();
        }

    }


    buildSpinner.stop();

    let duration = Math.round(now() - startTime)
    Log.info(`Command completed in ${duration}s`)

    return {success: true}
}

async function getTemplate(templateFileName) {
    let templateFilePath = path.join(rootPath, templateFileName)
    if (!fs.existsSync(templateFilePath)) {
        return Errors.message(`The template.yml file could not be found in this directory. Either create it or specify the template file name as a parameter. (rootPath: ${rootPath})`)
    }

    let fileData = fs.readFileSync(templateFilePath, 'utf8')
    if (Util.strings.isEmpty(fileData)) {
        return Errors.message(`The template.yml file is empty. (templateFilePath: ${templateFilePath})`)
    }

    try {
        let parsedTemplate = load(fileData, {schema: JSON_SCHEMA})
        return {success: true, parsedTemplate: parsedTemplate}
    } catch (e) {
        return Errors.message(`The template failed to parse; the YAML syntax does not seem correct. (templateFilePath: ${templateFilePath}, fileData: ${fileData})`)

    }

}

export {deployCommand}
