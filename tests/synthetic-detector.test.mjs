import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  TypographicDegenerationDetector,
  SemanticContextCollisionDetector,
  CutaneousPlasticityDetector,
  HalftoneFrequencyDetector,
  SyntheticCampaignArtifactDetector
} from "../src/core/synthetic-detector.mjs";

describe("Synthetic Artifact Detector Suite", () => {
  describe("TypographicDegenerationDetector", () => {
    const detector = new TypographicDegenerationDetector();

    it("calculates Shannon character entropy correctly", () => {
      const lowEntropy = TypographicDegenerationDetector.calculateShannonEntropy("aaaaaa");
      assert.equal(lowEntropy, 0.0);

      const highEntropy = TypographicDegenerationDetector.calculateShannonEntropy("abcdef");
      assert.ok(highEntropy > 2.5);
    });

    it("identifies illegal consonant runs typical of diffusion glyph melting", () => {
      const normalRun = TypographicDegenerationDetector.getMaxConsonantRun("spring");
      assert.equal(normalRun, 3);

      const meltingRun = TypographicDegenerationDetector.getMaxConsonantRun("strngtz");
      assert.ok(meltingRun >= 7);
    });

    it("detects pseudo-alphabetic bigrams in non-lexical words", () => {
      assert.equal(TypographicDegenerationDetector.isPseudoAlphabetic("healthy"), false);
      assert.equal(TypographicDegenerationDetector.isPseudoAlphabetic("mrxqjtz"), true);
      assert.equal(TypographicDegenerationDetector.isPseudoAlphabetic("fzzerp"), true);
    });

    it("flags degraded text segments with low OCR confidence", () => {
      const degradedText = ["mrxqjtz", "fzzerp", "strngtz", "qkallx"];
      const confidences = [0.45, 0.40, 0.35, 0.50];
      const result = detector.evaluate(degradedText, confidences);

      assert.ok(result.score >= 0.5);
      assert.equal(result.dimension, "typography");
      assert.ok(result.findings.length > 0);
    });

    it("passes authentic English words cleanly", () => {
      const authenticText = ["make", "money", "fast", "with", "printing", "press"];
      const confidences = [0.98, 0.99, 0.95, 0.99, 0.97, 0.96];
      const result = detector.evaluate(authenticText, confidences);

      assert.equal(result.score, 0.0);
      assert.equal(result.findings.length, 0);
    });
  });

  describe("SemanticContextCollisionDetector", () => {
    const detector = new SemanticContextCollisionDetector();

    it("flags modern viral tokens embedded in 1950s declared era", () => {
      const text = "Make money fast from home with this new hydraulic press machine as seen on tv";
      const result = detector.evaluate(text, "1950s_vintage_print");

      assert.ok(result.score >= 0.70);
      const tokensFound = result.findings.map((f) => f.evidence?.token).filter(Boolean);
      assert.ok(tokensFound.includes("hydraulic press"));
      assert.ok(tokensFound.includes("as seen on tv"));
    });

    it("flags domain collision between home spare-time craft and heavy industrial forge", () => {
      const text = "Earn $10,000 a month spare time from home operating your industrial forge and hydraulic press";
      const result = detector.evaluate(text, "1950s_vintage_print");

      assert.ok(result.score >= 0.80);
      const domainCollisions = result.findings.filter((f) =>
        f.description.includes("Cross-domain latent space collision")
      );
      assert.ok(domainCollisions.length >= 1);
    });

    it("passes authentic 1950s mail-order copy without anachronism penalties", () => {
      const text = "Make extra money in spare time selling rubber stamps, greeting cards and envelopes by mail order";
      const result = detector.evaluate(text, "1950s_vintage_print");

      assert.equal(result.score, 0.0);
      assert.equal(result.findings.length, 0);
    });
  });

  describe("CutaneousPlasticityDetector", () => {
    const detector = new CutaneousPlasticityDetector();

    it("detects plastic specular transitions and missing dermal relief", () => {
      const syntheticPatches = [
        {
          patchId: "face_cheek_01",
          gradientSmoothness: 0.92,
          specularHighlightSteepness: 0.88,
          colorUniformity: 0.85,
          highFreqDetailPower: 0.12
        }
      ];
      const result = detector.evaluate(syntheticPatches);

      assert.ok(result.score >= 0.70);
      assert.ok(result.findings.some((f) => f.category === "cutaneous"));
    });

    it("recognizes natural human skin with biological texture", () => {
      const naturalPatches = [
        {
          patchId: "human_portrait_01",
          gradientSmoothness: 0.45,
          specularHighlightSteepness: 0.40,
          colorUniformity: 0.35,
          highFreqDetailPower: 0.78
        }
      ];
      const result = detector.evaluate(naturalPatches);

      assert.equal(result.score, 0.0);
      assert.equal(result.findings.length, 0);
    });
  });

  describe("HalftoneFrequencyDetector", () => {
    const detector = new HalftoneFrequencyDetector();

    it("flags missing discrete CMYK screen peaks and wide Gaussian spectral spread", () => {
      const syntheticNoise = {
        hasDiscreteSpatialPeaks: false,
        radialSpectralEnergySpread: 0.82,
        dotGainRegularity: 0.40,
        spatialAngleCoherence: 0.15
      };
      const result = detector.evaluate(syntheticNoise);

      assert.ok(result.score >= 0.80);
      assert.ok(result.findings.some((f) => f.category === "halftone"));
    });

    it("validates authentic mechanical 4-color Ben Day rosette pattern", () => {
      const authenticHalftone = {
        hasDiscreteSpatialPeaks: true,
        radialSpectralEnergySpread: 0.22,
        dotGainRegularity: 0.85,
        spatialAngleCoherence: 0.92
      };
      const result = detector.evaluate(authenticHalftone);

      assert.equal(result.score, 0.0);
      assert.equal(result.findings.length, 0);
    });
  });

  describe("SyntheticCampaignArtifactDetector (End-to-End Orchestrator)", () => {
    const masterDetector = new SyntheticCampaignArtifactDetector();

    it("accurately classifies the Westminster Amendment 87 'Hydraulic Press' card as synthetic AI slop", () => {
      const report = masterDetector.analyzeAdPanel({
        artifactId: "CO_AMENDMENT87_HYDRAULIC_PRESS",
        textSegments: [
          "MAKE MONEY FAST! HYDRAULIC PRESS AS SEEN ON TV!",
          "Make $10,000 a Month From Home in your spare time!",
          "mracle diet pill zzp llx fzzerp"
        ],
        declaredEra: "1950s_vintage_print",
        ocrConfidences: [0.95, 0.92, 0.45],
        skinMetrics: [
          {
            patchId: "salesman_face",
            gradientSmoothness: 0.90,
            specularHighlightSteepness: 0.85,
            colorUniformity: 0.80,
            highFreqDetailPower: 0.15
          }
        ],
        halftoneMetrics: {
          hasDiscreteSpatialPeaks: false,
          radialSpectralEnergySpread: 0.78,
          dotGainRegularity: 0.35,
          spatialAngleCoherence: 0.20
        }
      });

      assert.ok(report.syntheticProbability >= 0.70);
      assert.equal(report.verdict, "DEFINITIVE_AI_SLOP");
      assert.ok(report.flaggedTokens.includes("hydraulic press"));
      assert.ok(report.flaggedTokens.includes("as seen on tv"));
    });

    it("accurately classifies authentic historical lithographic print as authentic human", () => {
      const report = masterDetector.analyzeAdPanel({
        artifactId: "HISTORICAL_1954_COMIC_AD",
        textSegments: [
          "Make money fast selling greeting cards and stamps in spare time",
          "Guaranteed satisfaction or your money back"
        ],
        declaredEra: "1950s_vintage_print",
        ocrConfidences: [0.98, 0.97],
        skinMetrics: [
          {
            patchId: "engraved_face",
            gradientSmoothness: 0.40,
            specularHighlightSteepness: 0.35,
            colorUniformity: 0.45,
            highFreqDetailPower: 0.80
          }
        ],
        halftoneMetrics: {
          hasDiscreteSpatialPeaks: true,
          radialSpectralEnergySpread: 0.18,
          dotGainRegularity: 0.88,
          spatialAngleCoherence: 0.94
        }
      });

      assert.ok(report.syntheticProbability < 0.15);
      assert.equal(report.verdict, "AUTHENTIC_HUMAN");
      assert.equal(report.flaggedTokens.length, 0);
    });
  });
});
