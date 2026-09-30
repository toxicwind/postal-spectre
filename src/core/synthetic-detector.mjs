/**
 * @file synthetic-detector.mjs
 * @package @sovereign/postal-spectre
 * 
 * Generative AI Diffusion Artifact Detector for Political Campaign Media.
 * Multi-dimensional heuristic and statistical engine identifying:
 * - Diffusion model typographic degradation (glyph melting, illegal consonant clusters, Shannon character entropy).
 * - Semantic context collisions (e.g. 'hydraulic press' anachronisms in vintage pulp ads).
 * - Raytraced cutaneous sheen anomalies (over-smoothed epidermal gradients, plastic specular transitions).
 * - Halftone frequency variance (differentiating Ben Day rosette screens from isotropic digital noise overlays).
 * - Composite synthetic probability calibration & categorical verdicts.
 * 
 * Zero external runtime dependencies: Pure modern ESM JavaScript.
 */

/**
 * Common English lexicon sample for typographic validation.
 * @type {Set<string>}
 */
const BASE_ENGLISH_LEXICON = new Set([
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it",
  "for", "not", "on", "with", "he", "as", "you", "do", "at", "this", "but",
  "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will",
  "my", "one", "all", "would", "there", "their", "what", "so", "up", "out",
  "if", "about", "who", "get", "which", "go", "me", "when", "make", "can",
  "like", "time", "no", "just", "him", "know", "take", "people", "into",
  "year", "your", "good", "some", "could", "them", "see", "other", "than",
  "then", "now", "look", "only", "come", "its", "over", "think", "also",
  "back", "after", "use", "two", "how", "our", "work", "first", "well",
  "way", "even", "new", "want", "because", "any", "these", "give", "day",
  "most", "us", "fast", "money", "free", "easy", "guaranteed", "pill", "diet",
  "peace", "happiness", "success", "transform", "life", "month", "home",
  "doctors", "health", "experts", "thousands", "happy", "users", "agree",
  "miracle", "weight", "loss", "press", "enlightenment", "days", "results",
  "extra", "cash", "dollars", "burn", "away", "fat", "body", "secret"
]);

/**
 * Bigrams strongly uncharacteristic of natural English orthography.
 * @type {Set<string>}
 */
const PSEUDO_ALPHABETIC_BIGRAMS = new Set([
  "qk", "qj", "vj", "xj", "zx", "qx", "wq", "wv", "fz", "zzp", "llx", "jj", "qg", "zq"
]);

/**
 * Typographic & Glyph Degeneration Detector.
 */
export class TypographicDegenerationDetector {
  /**
   * Computes character Shannon entropy for a given string:
   * H(X) = - \sum p(x) \log_2 p(x)
   * @param {string} token 
   * @returns {number}
   */
  static calculateShannonEntropy(token) {
    if (!token || token.length < 2) return 0.0;
    const len = token.length;
    const freqMap = new Map();
    for (const char of token) {
      freqMap.set(char, (freqMap.get(char) || 0) + 1);
    }
    let entropy = 0.0;
    for (const count of freqMap.values()) {
      const p = count / len;
      entropy -= p * Math.log2(p);
    }
    return entropy;
  }

  /**
   * Checks if a token contains an abnormal run of consonants without vowels.
   * @param {string} token 
   * @param {number} threshold 
   * @returns {number} Max consecutive consonant length
   */
  static getMaxConsonantRun(token, threshold = 5) {
    const clean = token.toLowerCase();
    const parts = clean.split(/[aeiouy0-9\-']+/);
    let maxRun = 0;
    for (const part of parts) {
      if (part.length > maxRun) maxRun = part.length;
    }
    return maxRun;
  }

  /**
   * Checks if token exhibits pseudo-alphabetic bigrams typical of latent glyph melting.
   * @param {string} token 
   * @returns {boolean}
   */
  static isPseudoAlphabetic(token) {
    const clean = token.toLowerCase();
    for (const bigram of PSEUDO_ALPHABETIC_BIGRAMS) {
      if (clean.includes(bigram)) return true;
    }
    return false;
  }

  /**
   * Evaluates text segments and OCR confidences for diffusion typography failure modes.
   * @param {string[]} textSegments 
   * @param {number[]|null} [ocrConfidences=null] 
   * @returns {{ dimension: string, score: number, weight: number, confidence: number, findings: Array<object> }}
   */
  evaluate(textSegments, ocrConfidences = null) {
    const findings = [];
    if (!textSegments || textSegments.length === 0) {
      return {
        dimension: "typography",
        score: 0.0,
        weight: 0.30,
        confidence: 0.1,
        findings: []
      };
    }

    let totalWords = 0;
    let unrecognizableCount = 0;
    let consonantClusterViolations = 0;
    const flaggedDegradedTokens = [];

    for (const segment of textSegments) {
      const tokens = segment.match(/[A-Za-z0-9\-'\u00C0-\u024F]+/g) || [];
      for (const token of tokens) {
        totalWords += 1;
        const cleanTok = token.toLowerCase();

        // 1. Illegal consonant clustering
        const consonantRun = TypographicDegenerationDetector.getMaxConsonantRun(cleanTok);
        if (cleanTok.length > 4 && consonantRun >= 5) {
          consonantClusterViolations += 1;
          flaggedDegradedTokens.push(token);
        }

        // 2. Lexicon check and pseudo-alphabetic curves
        if (cleanTok.length > 3 && !BASE_ENGLISH_LEXICON.has(cleanTok)) {
          if (!/^\$?\d+[\,\.]?\d*$/.test(cleanTok)) {
            if (TypographicDegenerationDetector.isPseudoAlphabetic(cleanTok)) {
              unrecognizableCount += 1;
              flaggedDegradedTokens.push(token);
            }
          }
        }
      }
    }

    const unrecRatio = unrecognizableCount / Math.max(1, totalWords);
    const clusterRatio = consonantClusterViolations / Math.max(1, totalWords);

    let typoScore = 0.0;
    if (unrecRatio > 0.12) {
      typoScore += 0.45;
      findings.push({
        category: "typography",
        severity: Math.min(1.0, unrecRatio * 2.0),
        description: "High ratio of non-lexical pseudo-glyphs detected in body/testimonial copy.",
        evidence: {
          unrecognizableRatio: Number(unrecRatio.toFixed(3)),
          samples: flaggedDegradedTokens.slice(0, 6)
        }
      });
    }

    if (clusterRatio > 0.06) {
      typoScore += 0.35;
      findings.push({
        category: "typography",
        severity: Math.min(1.0, clusterRatio * 3.0),
        description: "High frequency of illegal consonant runs typical of diffusion sub-pixel melting.",
        evidence: {
          consonantClusterRatio: Number(clusterRatio.toFixed(3)),
          samples: flaggedDegradedTokens.slice(0, 4)
        }
      });
    }

    if (ocrConfidences && ocrConfidences.length > 0) {
      const lowConfCount = ocrConfidences.filter((c) => c < 0.65).length;
      const lowConfRatio = lowConfCount / ocrConfidences.length;
      if (lowConfRatio > 0.20) {
        typoScore += 0.20;
        findings.push({
          category: "typography",
          severity: lowConfRatio,
          description: "Optical character recognizer confidence degradation across body segments.",
          evidence: { lowConfidenceRatio: Number(lowConfRatio.toFixed(3)) }
        });
      }
    }

    const finalScore = Math.min(1.0, typoScore);
    const confidence = totalWords > 8 ? 0.85 : 0.40;

    return {
      dimension: "typography",
      score: Number(finalScore.toFixed(4)),
      weight: 0.30,
      confidence,
      findings
    };
  }
}

/**
 * Semantic Context Collision & Chronological Anachronism Detector.
 */
export class SemanticContextCollisionDetector {
  static ERA_SPECIFICATIONS = {
    "1950s_vintage_print": {
      anachronisms: {
        "hydraulic press": {
          rationale: "Modern viral content trope collision with 1950s print shop ad",
          severity: 0.95
        },
        "as seen on tv": {
          rationale: "1950s pulp ads rarely used 1980s direct-response infomercial syntax",
          severity: 0.70
        },
        "transform your life": {
          rationale: "Modern self-help coaching phrasing post-1980",
          severity: 0.60
        },
        "miracle diet pill": {
          rationale: "Modern supplement formulation marketing terminology",
          severity: 0.50
        },
        "easy pill": {
          rationale: "Contemporary supplement marketing vernacular",
          severity: 0.55
        },
        "month from home": {
          rationale: "Modern internet remote work phrasing vs vintage 'spare time earnings'",
          severity: 0.65
        }
      }
    }
  };

  static DOMAIN_INCOMPATIBILITIES = [
    {
      primaryDomain: "home_based_craft_hobby",
      incompatibleDomain: "heavy_industrial_manufacturing",
      triggerPair: [
        ["from home", "spare time", "make $10,000", "$10,000 a month"],
        ["hydraulic press", "industrial forge", "press machine", "extruder"]
      ],
      explanation: "Home-based cottage craft ad hallucinating 10-ton industrial hydraulic equipment."
    }
  ];

  /**
   * Evaluates text for conceptual token bleed and chronological mismatches.
   * @param {string} fullText 
   * @param {string} [declaredEra="1950s_vintage_print"] 
   * @returns {{ dimension: string, score: number, weight: number, confidence: number, findings: Array<object> }}
   */
  evaluate(fullText, declaredEra = "1950s_vintage_print") {
    const findings = [];
    const normalizedText = (fullText || "").toLowerCase();
    let score = 0.0;

    const eraSpec = SemanticContextCollisionDetector.ERA_SPECIFICATIONS[declaredEra];
    if (eraSpec) {
      for (const [targetToken, meta] of Object.entries(eraSpec.anachronisms)) {
        if (normalizedText.includes(targetToken)) {
          score += meta.severity * 0.5;
          findings.push({
            category: "semantic",
            severity: meta.severity,
            description: `Chronological or context anomaly: '${targetToken}'`,
            evidence: {
              token: targetToken,
              rationale: meta.rationale
            }
          });
        }
      }
    }

    for (const rule of SemanticContextCollisionDetector.DOMAIN_INCOMPATIBILITIES) {
      const primMatch = rule.triggerPair[0].some((t) => normalizedText.includes(t));
      const incompMatch = rule.triggerPair[1].some((t) => normalizedText.includes(t));
      if (primMatch && incompMatch) {
        score += 0.55;
        findings.push({
          category: "semantic",
          severity: 0.90,
          description: `Cross-domain latent space collision: ${rule.primaryDomain} + ${rule.incompatibleDomain}`,
          evidence: { rule: rule.explanation }
        });
      }
    }

    const finalScore = Math.min(1.0, score);
    return {
      dimension: "semantic",
      score: Number(finalScore.toFixed(4)),
      weight: 0.35,
      confidence: 0.90,
      findings
    };
  }
}

/**
 * Cutaneous Sheen & Raytraced Plasticity Detector.
 */
export class CutaneousPlasticityDetector {
  /**
   * Evaluates skin region telemetry for diffusion specular sheen and epidermal over-smoothing.
   * @param {Array<{ patchId: string, gradientSmoothness: number, specularHighlightSteepness: number, colorUniformity: number, highFreqDetailPower: number }>} patches 
   * @returns {{ dimension: string, score: number, weight: number, confidence: number, findings: Array<object> }}
   */
  evaluate(patches = []) {
    const findings = [];
    if (!patches || patches.length === 0) {
      return {
        dimension: "cutaneous",
        score: 0.0,
        weight: 0.15,
        confidence: 0.0,
        findings: []
      };
    }

    const n = patches.length;
    const avgSmoothness = patches.reduce((sum, p) => sum + (p.gradientSmoothness || 0), 0) / n;
    const avgSpecular = patches.reduce((sum, p) => sum + (p.specularHighlightSteepness || 0), 0) / n;
    const avgHighFreq = patches.reduce((sum, p) => sum + (p.highFreqDetailPower || 0), 0) / n;

    let score = 0.0;
    if (avgSmoothness > 0.75) {
      score += 0.45;
      findings.push({
        category: "cutaneous",
        severity: avgSmoothness,
        description: "Synthetic cutaneous over-smoothing: skin gradient lacks biological follicular variation.",
        evidence: { averageSmoothness: Number(avgSmoothness.toFixed(3)) }
      });
    }

    if (avgSpecular > 0.70) {
      score += 0.35;
      findings.push({
        category: "cutaneous",
        severity: avgSpecular,
        description: "Raytraced plastic specular sheen: highlight transitions mimic polished polymer.",
        evidence: { specularSteepness: Number(avgSpecular.toFixed(3)) }
      });
    }

    if (avgHighFreq < 0.25) {
      score += 0.25;
      findings.push({
        category: "cutaneous",
        severity: 1.0 - avgHighFreq,
        description: "High-frequency dermal detail deficit (missing epidermal micro-relief).",
        evidence: { highFreqPower: Number(avgHighFreq.toFixed(3)) }
      });
    }

    const finalScore = Math.min(1.0, score);
    return {
      dimension: "cutaneous",
      score: Number(finalScore.toFixed(4)),
      weight: 0.15,
      confidence: 0.85,
      findings
    };
  }
}

/**
 * Halftone Frequency Variance Detector (Ben Day vs Digital Noise).
 */
export class HalftoneFrequencyDetector {
  /**
   * Differentiates true mechanical lithographic Ben Day screen angles from isotropic digital noise.
   * @param {{ hasDiscreteSpatialPeaks: boolean, radialSpectralEnergySpread: number, dotGainRegularity: number, spatialAngleCoherence: number }} metrics 
   * @returns {{ dimension: string, score: number, weight: number, confidence: number, findings: Array<object> }}
   */
  evaluate(metrics) {
    const findings = [];
    let score = 0.0;

    if (!metrics) {
      return {
        dimension: "halftone",
        score: 0.0,
        weight: 0.20,
        confidence: 0.1,
        findings: []
      };
    }

    if (!metrics.hasDiscreteSpatialPeaks) {
      score += 0.50;
      findings.push({
        category: "halftone",
        severity: 0.85,
        description: "Absence of discrete screen frequency peaks: background noise is isotropic digital simulation.",
        evidence: { hasDiscretePeaks: false }
      });
    }

    if (metrics.radialSpectralEnergySpread > 0.65) {
      score += 0.35;
      findings.push({
        category: "halftone",
        severity: metrics.radialSpectralEnergySpread,
        description: "High radial spectral dispersion consistent with post-render Gaussian/Perlin noise overlay.",
        evidence: { spectralSpread: Number(metrics.radialSpectralEnergySpread.toFixed(3)) }
      });
    }

    if (metrics.spatialAngleCoherence < 0.30) {
      score += 0.25;
      findings.push({
        category: "halftone",
        severity: 1.0 - metrics.spatialAngleCoherence,
        description: "Lack of CMYK screen angle alignment (missing standard 15°, 45°, 75° rosette structure).",
        evidence: { angleCoherence: Number(metrics.spatialAngleCoherence.toFixed(3)) }
      });
    }

    const finalScore = Math.min(1.0, score);
    return {
      dimension: "halftone",
      score: Number(finalScore.toFixed(4)),
      weight: 0.20,
      confidence: 0.85,
      findings
    };
  }
}

/**
 * Master Synthetic Campaign Artifact Detector.
 * Coordinates typographic, semantic, cutaneous, and halftone dimensions.
 */
export class SyntheticCampaignArtifactDetector {
  constructor() {
    this.typoDetector = new TypographicDegenerationDetector();
    this.semanticDetector = new SemanticContextCollisionDetector();
    this.cutaneousDetector = new CutaneousPlasticityDetector();
    this.halftoneDetector = new HalftoneFrequencyDetector();
  }

  /**
   * Analyzes an advertising panel and returns a comprehensive synthetic detection report.
   * @param {object} params
   * @param {string} params.artifactId
   * @param {string[]} params.textSegments
   * @param {string} [params.declaredEra="1950s_vintage_print"]
   * @param {number[]|null} [params.ocrConfidences=null]
   * @param {Array<object>|null} [params.skinMetrics=null]
   * @param {object|null} [params.halftoneMetrics=null]
   * @param {object} [params.metadata={}]
   * @returns {object} SyntheticDetectionReport
   */
  analyzeAdPanel({
    artifactId,
    textSegments = [],
    declaredEra = "1950s_vintage_print",
    ocrConfidences = null,
    skinMetrics = null,
    halftoneMetrics = null,
    metadata = {}
  }) {
    const fullText = (textSegments || []).join(" ");
    const mTypo = this.typoDetector.evaluate(textSegments, ocrConfidences);
    const mSem = this.semanticDetector.evaluate(fullText, declaredEra);
    const mCut = this.cutaneousDetector.evaluate(skinMetrics || []);
    const mHalf = this.halftoneDetector.evaluate(
      halftoneMetrics || {
        hasDiscreteSpatialPeaks: true,
        radialSpectralEnergySpread: 0.2,
        dotGainRegularity: 0.8,
        spatialAngleCoherence: 0.9
      }
    );

    const dimensionScores = {
      typography: mTypo,
      semantic: mSem,
      cutaneous: mCut,
      halftone: mHalf
    };

    let totalWeight = 0.0;
    let weightedScoreSum = 0.0;
    for (const m of Object.values(dimensionScores)) {
      const effectiveWeight = m.weight * m.confidence;
      totalWeight += effectiveWeight;
      weightedScoreSum += m.score * effectiveWeight;
    }

    const compositeScore = totalWeight > 0 ? weightedScoreSum / totalWeight : 0.0;
    const finalScore = Number(Math.min(1.0, Math.max(0.0, compositeScore)).toFixed(4));

    let verdict = "AUTHENTIC_HUMAN";
    if (finalScore >= 0.70) {
      verdict = "DEFINITIVE_AI_SLOP";
    } else if (finalScore >= 0.50) {
      verdict = "PROBABLE_SYNTHETIC";
    } else if (finalScore >= 0.30) {
      verdict = "AMBIGUOUS";
    } else if (finalScore >= 0.15) {
      verdict = "PROBABLE_HUMAN";
    }

    const allAnomalies = [];
    const flaggedTokensSet = new Set();

    for (const m of Object.values(dimensionScores)) {
      for (const finding of m.findings) {
        allAnomalies.push(finding);
        if (finding.evidence?.samples) {
          for (const sample of finding.evidence.samples) {
            flaggedTokensSet.add(sample);
          }
        }
        if (finding.evidence?.token) {
          flaggedTokensSet.add(finding.evidence.token);
        }
      }
    }

    return {
      artifactId,
      syntheticProbability: finalScore,
      verdict,
      dimensionScores,
      flaggedTokens: Array.from(flaggedTokensSet),
      anomalies: allAnomalies,
      metadata
    };
  }
}
