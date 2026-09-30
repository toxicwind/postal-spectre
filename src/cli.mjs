#!/usr/bin/env bun
/**
 * @file cli.mjs
 * @package @sovereign/postal-spectre
 * 
 * Command-line interface for PostalSpectre.
 */

import { PostalSpectrePipeline } from "./core/pipeline.mjs";

console.log("=== PostalSpectre v1.0.0 (Bun 1.4.2 Production Engine) ===");
const pipeline = new PostalSpectrePipeline();

const sampleOcr = `
8800 NON-PROFIT ORG US POSTAGE PAID AMERICANS FOR PROSPERITY
0134014 T90 P1 ***********AUTO**SCH 5-DIGIT 80234
MARIA FERNANDEZ
OR CURRENT RESIDENT
1234 W 100TH AVE
WESTMINSTER CO 80234
Paid for by Americans for Prosperity Colorado Issue Committee. Registered Agent: Jordan Ellis.
`;

const result = pipeline.auditMailer({
  rawOcrText: sampleOcr,
  textSegments: ["MAKE MONEY FAST! HYDRAULIC PRESS AS SEEN ON TV"],
});

console.log(JSON.stringify(result, null, 2));
