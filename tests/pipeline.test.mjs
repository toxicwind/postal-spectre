import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  PostalSpectrePipeline,
  PolicyTopic,
  AssertionPolarity,
  AffectiveTone,
  VoterRecord
} from "../src/index.mjs";

describe("PostalSpectre Integrated Pipeline Suite", () => {
  const pipeline = new PostalSpectrePipeline();

  const westminsterOcr = `
  IF IT SEEMS TOO GOOD TO BE TRUE... IT PROBABLY IS.
  MAKE MONEY FAST! HYDRAULIC PRESS
  789 Sherman Street, Suite 550, Denver, CO 80203
  8800 NON-PROFIT ORG US POSTAGE PAID AMERICANS FOR PROSPERITY
  0134014 T90 P1 ***********AUTO**SCH 5-DIGIT 80234
  DEBORAH ORTEGA
  OR CURRENT RESIDENT
  2787 W 106TH CIR
  WESTMINSTER CO 80234-3558
  Amendment 87 asks you to believe it only affects millionaires.
  VOTE NO ON AMENDMENT 87
  Paid for by Americans for Prosperity Colorado Issue Committee. Registered Agent: Margee Clancy.
  `;

  it("executes comprehensive end-to-end audit cleanly", () => {
    const voter = new VoterRecord({
      voterId: "CO_80234_ORTEGA",
      surname: "Ortega",
      firstName: "Deborah",
      address: "2787 W 106th Cir",
      zip5: "80234",
      isHomeowner: true,
      residentAges: [68, 34],
      hasShiftOrHourlyWorker: true,
      partyAffiliation: "U"
    });

    const mailBatch = [
      {
        itemId: "EVANS_01",
        sponsorName: "Gabe Evans for Congress",
        beneficiaryOrActor: "Gabe Evans",
        topic: PolicyTopic.GROCERY_FOOD_PRICES,
        assertionText: "Lowers food prices",
        polarity: AssertionPolarity.REDUCES_COST_OR_PROTECTS,
        affectiveTone: AffectiveTone.CIVIC_REASSURANCE,
        citedAuthority: "H.R. 1, 7/3/25"
      },
      {
        itemId: "RUTINEL_02",
        sponsorName: "AFP Action",
        beneficiaryOrActor: "Manny Rutinel",
        topic: PolicyTopic.GROCERY_FOOD_PRICES,
        assertionText: "Hikes grocery prices",
        polarity: AssertionPolarity.INCREASES_COST_OR_THREATENS,
        affectiveTone: AffectiveTone.PANIC_ALARM,
        citedAuthority: "HB 26-1296"
      }
    ];

    const audit = pipeline.auditMailer({
      rawOcrText: westminsterOcr,
      textSegments: ["MAKE MONEY FAST! HYDRAULIC PRESS AS SEEN ON TV!"],
      voterRecord: voter,
      mailBatch: mailBatch,
      artifactId: "CO_08_WESTMINSTER_TEST"
    });

    assert.equal(audit.dossier.address.recipientName, "Deborah Ortega");
    assert.equal(audit.dossier.permit.permitNumber, "8800");
    assert.equal(audit.dossier.disclaimer.registeredAgent, "Margee Clancy");
    assert.ok(audit.syntheticReport.syntheticProbability >= 0.30);
    assert.ok(audit.targetingScorecard.spanishSurnameProbability >= 0.90);
    assert.equal(audit.contradictions.length, 1);
    assert.ok(audit.depletionMetrics.compositeSignalJammingIndex > 0);
  });
});
