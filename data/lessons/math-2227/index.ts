import type { Lesson } from "@/lib/lessons/types";
import besselFunctions from "./bessel-functions";
import cauchyIntegral from "./cauchy-integral";
import cauchyRiemann from "./cauchy-riemann";
import cauchyTheorem from "./cauchy-theorem";
import complexFunctions from "./complex-functions";
import complexRoots from "./complex-roots";
import conformalMapping from "./conformal-mapping";
import contourIntegrals from "./contour-integrals";
import finiteFourierTransform from "./finite-fourier-transform";
import fourierHalfRange from "./fourier-half-range";
import fourierIntegral from "./fourier-integral";
import gravitationalPotential from "./gravitational-potential";
import heatWaveEquation from "./heat-wave-equation";
import laplaceEquation from "./laplace-equation";
import legendrePolynomials from "./legendre-polynomials";
import legendreProofs from "./legendre-proofs";
import residues from "./residues";
import seriesSolution from "./series-solution";
import sphericalHarmonics from "./spherical-harmonics";
import taylorLaurent from "./taylor-laurent";

/** The lessons of Math 2227, in the order of its syllabus. */
export const lessons: Lesson[] = [
  complexRoots,
  complexFunctions,
  cauchyRiemann,
  cauchyTheorem,
  cauchyIntegral,
  taylorLaurent,
  residues,
  contourIntegrals,
  conformalMapping,
  fourierHalfRange,
  fourierIntegral,
  finiteFourierTransform,
  laplaceEquation,
  heatWaveEquation,
  sphericalHarmonics,
  gravitationalPotential,
  seriesSolution,
  besselFunctions,
  legendrePolynomials,
  legendreProofs,
];
