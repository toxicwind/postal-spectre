import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  SemanticContradictionEngine,
  PolicyTopic,
  AssertionPolarity,
  AffectiveTone,
  normalizeAddress
} from "../src/core/contradiction-engine.mjs";

describe("Semantic Contradiction & Signal Jamming Suite", () => {
  const engine = new SemanticContradictionEngine();

  it("handles empty or invalid mail batches gracefully", () => {
    const emptyResult = engine.analyzeBatch([]);
    assert.deepEqual(emptyResult.contradictions, []);
    assert.equal(emptyResult.metrics.totalItemsInBatch, 0);
    assert.equal(emptyResult.metrics.contradictionCount, 0);
    assert.equal(emptyResult.metrics.compositeSignalJammingIndex, 0.0);

    const nullResult = engine.analyzeBatch(null);
    assert.equal(nullResult.metrics.totalItemsInBatch, 0);
  });

  it("returns zero contradictions for a single mail item", () => {
    const singleBatch = [
      {
        itemId: "MAIL_01",
        sponsorName: "Gabe Evans for Congress",
        beneficiaryOrActor: "Gabe Evans",
        topic: PolicyTopic.GROCERY_FOOD_PRICES,
        assertionText: "Delivered tax cuts that lower food prices",
        polarity: AssertionPolarity.REDUCES_COST_OR_PROTECTS,
        affectiveTone: AffectiveTone.CIVIC_REASSURANCE
      }
    ];
    const result = engine.analyzeBatch(singleBatch);
    assert.equal(result.contradictions.length, 0);
    assert.equal(result.metrics.totalItemsInBatch, 1);
    assert.equal(result.metrics.topicCollisionDensity, 0.0);
  });

  it("returns zero contradictions for concordant multi-piece mail on same topic", () => {
    const concordantBatch = [
      {
        itemId: "MAIL_01",
        sponsorName: "Group A",
        beneficiaryOrActor: "Candidate X",
        topic: PolicyTopic.TAX_BURDEN_MIDDLE_CLASS,
        assertionText: "Candidate X votes to cut property taxes",
        polarity: AssertionPolarity.REDUCES_COST_OR_PROTECTS,
        affectiveTone: AffectiveTone.CIVIC_REASSURANCE
      },
      {
        itemId: "MAIL_02",
        sponsorName: "Group B",
        beneficiaryOrActor: "Candidate X",
        topic: PolicyTopic.TAX_BURDEN_MIDDLE_CLASS,
        assertionText: "Candidate X eliminates state income tax burden",
        polarity: AssertionPolarity.REDUCES_COST_OR_PROTECTS,
        affectiveTone: AffectiveTone.CIVIC_REASSURANCE
      }
    ];
    const result = engine.analyzeBatch(concordantBatch);
    assert.equal(result.contradictions.length, 0);
    assert.equal(result.metrics.contradictionCount, 0);
  });

  it("filters out items delivered to different addresses", () => {
    const differentAddressBatch = [
      {
        itemId: "MAIL_01",
        sponsorName: "Group A",
        beneficiaryOrActor: "Candidate X",
        topic: PolicyTopic.GROCERY_FOOD_PRICES,
        assertionText: "Lowers food prices",
        polarity: AssertionPolarity.REDUCES_COST_OR_PROTECTS,
        affectiveTone: AffectiveTone.CIVIC_REASSURANCE,
        deliveryAddress: "2787 W 106th Cir, Westminster CO"
      },
      {
        itemId: "MAIL_02",
        sponsorName: "Group B",
        beneficiaryOrActor: "Opponent Y",
        topic: PolicyTopic.GROCERY_FOOD_PRICES,
        assertionText: "Hikes food prices",
        polarity: AssertionPolarity.INCREASES_COST_OR_THREATENS,
        affectiveTone: AffectiveTone.PANIC_ALARM,
        deliveryAddress: "1234 Main St, Denver CO"
      }
    ];
    const result = engine.analyzeBatch(differentAddressBatch);
    assert.equal(result.contradictions.length, 0);
  });

  it("correctly models the Westminster ground-truth mailbag paradox", () => {
    const targetAddress = "2787 W 106th Cir, Westminster CO 80234-3558";

    const mailBatch = [
      {
        itemId: "MAIL_EVANS_01",
        sponsorName: "Gabe Evans for Congress",
        beneficiaryOrActor: "Gabe Evans",
        topic: PolicyTopic.GROCERY_FOOD_PRICES,
        assertionText: "Delivered largest tax cuts in history; lowers family food bills",
        polarity: AssertionPolarity.REDUCES_COST_OR_PROTECTS,
        affectiveTone: AffectiveTone.CIVIC_REASSURANCE,
        citedAuthority: "H.R. 1, 7/3/25",
        deliveryAddress: targetAddress
      },
      {
        itemId: "MAIL_RUTINEL_IE_02",
        sponsorName: "AFP Action",
        beneficiaryOrActor: "Manny Rutinel",
        topic: PolicyTopic.GROCERY_FOOD_PRICES,
        assertionText: "Advocated taxes on meat, dairy, and eggs; gas, utilities, and food more expensive",
        polarity: AssertionPolarity.INCREASES_COST_OR_THREATENS,
        affectiveTone: AffectiveTone.PANIC_ALARM,
        citedAuthority: "HB 26-1296",
        deliveryAddress: targetAddress
      },
      {
        itemId: "MAIL_AMENDMENT87_03",
        sponsorName: "Americans for Prosperity Colorado Issue Committee",
        beneficiaryOrActor: "Colorado Homeowners",
        topic: PolicyTopic.TAX_BURDEN_MIDDLE_CLASS,
        assertionText: "Amendment 87 is a scam; graduated income tax will devour middle class budgets",
        polarity: AssertionPolarity.INCREASES_COST_OR_THREATENS,
        affectiveTone: AffectiveTone.SATIRICAL_SKEPTICISM,
        citedAuthority: "Initiative #195 Text",
        postalPermit: "Permit #8800",
        deliveryAddress: targetAddress
      }
    ];

    const result = engine.analyzeBatch(mailBatch);

    assert.equal(result.contradictions.length, 1);
    const c = result.contradictions[0];
    assert.equal(c.topic, PolicyTopic.GROCERY_FOOD_PRICES);
    assert.equal(c.authorityConflict, true);
    assert.ok(c.description.includes("Gabe Evans for Congress"));
    assert.ok(c.description.includes("AFP Action"));

    const { metrics } = result;
    assert.equal(metrics.totalItemsInBatch, 3);
    assert.equal(metrics.contradictionCount, 1);
    assert.equal(metrics.topicCollisionDensity, 0.3333);
    assert.equal(metrics.affectiveDivergenceEntropy, 1.0);
    assert.equal(metrics.epistemicAuthorityConflictRate, 1.0);
    assert.equal(metrics.compositeSignalJammingIndex, 0.6667);
  });

  it("normalizes delivery addresses reliably across formatting variances", () => {
    const a1 = "2787 W. 106th Cir., Westminster, CO 80234";
    const a2 = "2787 W 106TH CIR WESTMINSTER CO 80234";
    assert.equal(normalizeAddress(a1), normalizeAddress(a2));
  });
});
