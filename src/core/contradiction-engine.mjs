/**
 * @file contradiction-engine.mjs
 * @package @sovereign/postal-spectre
 * 
 * Semantic Contradiction and Cognitive Depletion Scorer for Direct-Mail Campaigns.
 * Evaluates:
 * - Pairwise topic polarity collisions co-delivered to the same residential address.
 * - Epistemic authority conflict rates (conflicting citations, e.g. H.R. 1 vs HB 26-1296).
 * - Affective Divergence Shannon Entropy across emotional registers.
 * - Composite Signal Jamming Index modeling consumer decision fatigue.
 * 
 * Zero external runtime dependencies: Pure modern ESM JavaScript.
 */

/**
 * Standard policy topics for direct-mail campaign monitoring.
 * @readonly
 * @enum {string}
 */
export const PolicyTopic = Object.freeze({
  GROCERY_FOOD_PRICES: "GROCERY_FOOD_PRICES",
  ENERGY_AND_UTILITIES: "ENERGY_AND_UTILITIES",
  TAX_BURDEN_MIDDLE_CLASS: "TAX_BURDEN_MIDDLE_CLASS",
  RETIREMENT_SECURITY: "RETIREMENT_SECURITY",
  PUBLIC_CORRUPTION: "PUBLIC_CORRUPTION",
  HEALTHCARE_COSTS: "HEALTHCARE_COSTS"
});

/**
 * Economic impact polarity asserted by a mail piece.
 * @readonly
 * @enum {number}
 */
export const AssertionPolarity = Object.freeze({
  REDUCES_COST_OR_PROTECTS: 1,
  INCREASES_COST_OR_THREATENS: -1,
  NEUTRAL_OR_STRUCTURAL: 0
});

/**
 * Emotional persuasion registers.
 * @readonly
 * @enum {string}
 */
export const AffectiveTone = Object.freeze({
  CIVIC_REASSURANCE: "CIVIC_REASSURANCE",
  PANIC_ALARM: "PANIC_ALARM",
  SATIRICAL_SKEPTICISM: "SATIRICAL_SKEPTICISM"
});

/**
 * Normalizes delivery address strings for grouping.
 * @param {string} addr 
 * @returns {string}
 */
export function normalizeAddress(addr) {
  if (!addr) return "";
  return addr
    .toUpperCase()
    .replace(/[,.]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Master Semantic Contradiction & Signal Jamming Engine.
 */
export class SemanticContradictionEngine {
  /**
   * Analyzes a co-delivered batch of direct-mail items targeting a single residential address.
   * @param {Array<{
   *   itemId: string,
   *   sponsorName: string,
   *   beneficiaryOrActor: string,
   *   topic: string,
   *   assertionText: string,
   *   polarity: number,
   *   affectiveTone: string,
   *   citedAuthority?: string,
   *   postalPermit?: string,
   *   deliveryAddress?: string
   * }>} items 
   * @returns {{
   *   contradictions: Array<{
   *     itemA: object,
   *     itemB: object,
   *     topic: string,
   *     description: string,
   *     authorityConflict: boolean
   *   }>,
   *   metrics: {
   *     totalItemsInBatch: number,
   *     contradictionCount: number,
   *     topicCollisionDensity: number,
   *     affectiveDivergenceEntropy: number,
   *     epistemicAuthorityConflictRate: number,
   *     compositeSignalJammingIndex: number
   *   }
   * }}
   */
  analyzeBatch(items = []) {
    if (!Array.isArray(items) || items.length === 0) {
      return {
        contradictions: [],
        metrics: {
          totalItemsInBatch: 0,
          contradictionCount: 0,
          topicCollisionDensity: 0.0,
          affectiveDivergenceEntropy: 0.0,
          epistemicAuthorityConflictRate: 0.0,
          compositeSignalJammingIndex: 0.0
        }
      };
    }

    const contradictions = [];
    const n = items.length;

    // 1. Detect pairwise polarity collisions on shared topics
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = items[i];
        const b = items[j];

        // Address match verification if both provide addresses
        if (a.deliveryAddress && b.deliveryAddress) {
          if (normalizeAddress(a.deliveryAddress) !== normalizeAddress(b.deliveryAddress)) {
            continue; // Not co-delivered to the same physical address
          }
        }

        if (a.topic === b.topic) {
          const isCollision =
            (a.polarity === AssertionPolarity.REDUCES_COST_OR_PROTECTS &&
              b.polarity === AssertionPolarity.INCREASES_COST_OR_THREATENS) ||
            (a.polarity === AssertionPolarity.INCREASES_COST_OR_THREATENS &&
              b.polarity === AssertionPolarity.REDUCES_COST_OR_PROTECTS);

          if (isCollision) {
            const hasAuthConflict = Boolean(a.citedAuthority && b.citedAuthority);
            const desc =
              `Polarity collision on topic '${a.topic}': ` +
              `'${a.sponsorName}' asserts cost reduction/protection while ` +
              `'${b.sponsorName}' asserts cost inflation/threat.`;

            contradictions.push({
              itemA: a,
              itemB: b,
              topic: a.topic,
              description: desc,
              authorityConflict: hasAuthConflict
            });
          }
        }
      }
    }

    // 2. Topic Collision Density
    const totalPairs = n > 1 ? (n * (n - 1)) / 2 : 1.0;
    const topicDensity = n > 1 ? contradictions.length / totalPairs : 0.0;

    // 3. Affective Divergence Shannon Entropy across emotional registers
    // H(Tone) = - \sum p(t) \log_2 p(t), normalized by \log_2(3) ~ 1.58496
    const toneCounts = new Map();
    for (const item of items) {
      const tone = item.affectiveTone || "UNKNOWN";
      toneCounts.set(tone, (toneCounts.get(tone) || 0) + 1);
    }

    let entropy = 0.0;
    for (const count of toneCounts.values()) {
      const p = count / n;
      if (p > 0) {
        entropy -= p * Math.log2(p);
      }
    }
    const maxEntropy = Math.log2(Object.keys(AffectiveTone).length); // log2(3) ~ 1.58496
    const normalizedEntropy = Math.min(1.0, entropy / maxEntropy);

    // 4. Epistemic Authority Conflict Rate
    const authConflictCount = contradictions.filter((c) => c.authorityConflict).length;
    const authRate = contradictions.length > 0 ? authConflictCount / contradictions.length : 0.0;

    // 5. Composite Signal Jamming Index
    // J = (0.50 * topicDensity) + (0.30 * normalizedEntropy) + (0.20 * authRate)
    const rawJammingIndex =
      0.50 * topicDensity + 0.30 * normalizedEntropy + 0.20 * authRate;
    const signalJammingIndex = Math.min(1.0, Math.max(0.0, rawJammingIndex));

    return {
      contradictions,
      metrics: {
        totalItemsInBatch: n,
        contradictionCount: contradictions.length,
        topicCollisionDensity: Number(topicDensity.toFixed(4)),
        affectiveDivergenceEntropy: Number(normalizedEntropy.toFixed(4)),
        epistemicAuthorityConflictRate: Number(authRate.toFixed(4)),
        compositeSignalJammingIndex: Number(signalJammingIndex.toFixed(4))
      }
    };
  }
}
