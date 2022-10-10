/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import {setupAuth} from "../Helpers/LoginHelper.js";
import {Errors} from "../Helpers/LocalLogger.js";
import {Util, theme} from "../Helpers/Utilities.js";

async function domainGetTargetCommand(_accessToken, domainName, options = {}) {
    if (Util.strings.isEmpty(domainName)) {
        return Errors.message("Please provide a domain name. Example: cloud domain getTarget app.example.com")
    }

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.getDomainTarget(domainName)
    if (result.success === false) {
        return Errors.message(`Failed to get the target for ${domainName} with error: ${result?.error ?? "unknown error"}`)
    }

    if (options.raw) {
        console.log(result.domainTarget)
        return {success: true, domainTarget: result.domainTarget}
    }

    console.log(`${theme.dim("Domain:")}  ${theme.secondary(result.domainName ?? domainName)}`)
    console.log(`${theme.dim("Target:")}  ${theme.link(result.domainTarget)}`)
    console.log(theme.dim("Point the domain's CNAME record to the target above."))

    return {success: true, domainTarget: result.domainTarget}
}

async function domainAddCommand(_accessToken, elementId, domainName) {
    if (Util.strings.isEmpty(elementId) || Util.strings.isEmpty(domainName)) {
        return Errors.message("Please provide an element id and a domain name. Example: cloud domain add container-html-test-qja1m4yq6 app.example.com")
    }

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.use(elementId).addDomain(domainName)
    if (result.success === false) {
        return Errors.message(`Failed to add domain ${domainName} to ${elementId} with error: ${result?.error ?? "unknown error"}`)
    }

    console.log(`${theme.success("✔")} Added ${theme.secondary(domainName)} to ${theme.secondary(elementId)}`)
    if (!Util.strings.isEmpty(result.domainTarget)) {
        console.log(`${theme.dim("└")} Point the domain's CNAME record to ${theme.link(result.domainTarget)}`)
    }

    return {success: true, domainId: result.domainId, domainTarget: result.domainTarget}
}

async function domainListCommand(_accessToken, elementId) {
    if (Util.strings.isEmpty(elementId)) {
        return Errors.message("Please provide an element id. Example: cloud domain list container-html-test-qja1m4yq6")
    }

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.use(elementId).listDomains()
    if (result.success === false) {
        return Errors.message(`Failed to list domains for ${elementId} with error: ${result?.error ?? "unknown error"}`)
    }

    let domains = result.domains ?? []
    if (domains.length === 0) {
        console.log(theme.dim(`No domains attached to ${elementId}.`))
        return {success: true, domains: domains}
    }

    console.log(theme.secondary(`Domains for ${elementId}:`))
    for (const domain of domains) {
        console.log(`  ${theme.secondary(domain.domainName)} ${theme.dim(`(${domain.domainId ?? "unknown"})`)}`)
    }

    return {success: true, domains: domains}
}

async function domainRemoveCommand(_accessToken, elementId, domainName) {
    if (Util.strings.isEmpty(elementId) || Util.strings.isEmpty(domainName)) {
        return Errors.message("Please provide an element id and a domain name. Example: cloud domain remove container-html-test-qja1m4yq6 app.example.com")
    }

    let setupRes = await setupAuth(_accessToken)
    if (!setupRes.success) return setupRes

    let result = await setupRes.cloud.use(elementId).removeDomain(domainName)
    if (result.success === false) {
        return Errors.message(`Failed to remove domain ${domainName} from ${elementId} with error: ${result?.error ?? "unknown error"}`)
    }

    console.log(`${theme.success("✔")} Removed ${theme.secondary(domainName)} from ${theme.secondary(elementId)}`)
    return {success: true}
}

export {
    domainGetTargetCommand,
    domainAddCommand,
    domainListCommand,
    domainRemoveCommand
}
