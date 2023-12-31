/*
 * Copyright (c) 2025-2026.  atagon GmbH.  All rights reserved.
 *
 * This file is part of the atagon codebase and may not be copied,
 *  distributed, or modified without explicit written permission from
 * atagon GmbH. https://www.atagon.com
 */

import fs from "fs";
import envPaths from "./getPaths.js";

const paths = envPaths('atagon-cloud-cli');

let configPath = paths.config + "/config.json"

// make sure that the config directory exists
if (!fs.existsSync(paths.config)) {
    fs.mkdirSync(paths.config, {recursive: true});
}

let config = {}

// read the config, creating an empty one on first run if it doesn't exist yet
if (!fs.existsSync(configPath)) {
    fs.writeFileSync(configPath, '{}', {flag: 'w'});
}

try {
    let raw = fs.readFileSync(configPath, 'utf8')
    config = JSON.parse(raw)
} catch (err) {
    console.error('Failed to read the Config', err);
}

const Config = function () {

    function get(key) {
        return config[key]
    }

    function set(key, value) {
        config[key] = value
        fs.writeFileSync(configPath, JSON.stringify(config, null, 4), {flag: 'w'});
    }

    function load() {
        let raw = fs.readFileSync(configPath, 'utf8');
        config = JSON.parse(raw);
    }


    return {get, set, load}
}()


export {Config}









