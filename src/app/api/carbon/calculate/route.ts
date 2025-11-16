// /src/app/api/carbon/calculate/route.ts

import CarbonCalculator from "@/services/carbonCalculator";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { gpuType, hours, region = "US" } = body;

    // Validate incoming parameters
    if (!gpuType || !hours) {
      return Response.json(
        { success: false, error: "gpuType and hours are required" },
        { status: 400 }
      );
    }

    // Run your real calculator logic
    const calc = CarbonCalculator.calculateEmissions(gpuType, hours, region);

    // Offset cost estimate
    const offset = CarbonCalculator.estimateOffsetCost(calc.creditsNeeded, 15.5);

    return Response.json({
      success: true,
      data: {
        co2Tons: calc.co2Tons,                        // tons CO2
        emissionsUnit: "tons CO2e",
        creditsNeeded: offset.creditsNeeded,          // tons = credits
        energyKwh: calc.energyKwh,                    // GPU energy usage
        currency: "USD",
        gpuType: calc.gpuType,
        gpuName: calc.gpuName,
        hours: calc.hours,
        region: calc.region,
        calculationMethod: "Carbon intensity × GPU power × operating hours",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Carbon calculation error:", error);
    return Response.json(
      { success: false, error: error.message || "Failed to calculate emissions" },
      { status: 500 }
    );
  }
}
