import React from "react";

const Methodology: React.FC = () => {
  return (
    <div className="prose max-w-none w-full text-gray-700 dark:text-gray-300">
      {/* Heading */}
      {/* <h2 className="text-xl font-semibold mb-4">Methodology for Rice Yield</h2> */}

      {/* Section */}
      <h3 className="font-semibold text-[20px]">Semi-Physical Approach</h3>
      <p className="text-[18px] my-4">
        The methodology is based on the concept that the biomass produced by a
        crop is a function of the amount of photosynthetically active radiation
        (PAR) absorbed, which in turn depends on incoming radiation and the
        crop's PAR interception capacity. This approach integrates biophysical
        principles with remote sensing observations to model crop growth and
        predict yield.
      </p>

      <p className="text-[18px] my-4">
        Biomass is a function of the total photosynthetically active radiation
        (PAR) and the ability of the plant to absorb (fAPAR) this radiation and
        to convert this radiation to dry matter through radiation use efficiency
        (RUE). The relationship between intercepted radiation and biomass
        accumulation forms the foundation of this semi-physical modeling
        approach. Yield is subsequently determined as a function of net dry
        matter production and the harvest index (HI) of the crop, which
        represents the partitioning of biomass between grain and vegetative
        components.
      </p>

      <p className="text-[18px]">
        Water Scalar derived from satellite images will be used as a limiting
        factor of crop yield, accounting for moisture stress conditions that may
        constrain crop growth below its potential. This is particularly
        important in regions where water availability is a primary limiting
        factor for agricultural production. Major factors of crop growth (i.e.,
        the radiation and the ability of the crop to convert the absorbed
        radiation into dry matter) are derived from satellite observations and
        used for estimating the yield at various spatial and temporal scales.
      </p>

      {/* SECTION */}
      <h3 className="font-semibold text-[18px] mt-8">Crop Mapping</h3>
      <p className="text-[18px] my-4">
        The generation of an accurate crop map for the current and historical
        years is the first important step in all approaches for crop yield
        estimation. Accurate spatial identification of crop extent is essential
        for applying yield models correctly and for aggregating pixel-level
        estimates to administrative units. Crop layers can be generated using
        both SAR (Synthetic Aperture Radar) and Optical medium resolution (5-30
        m) satellite data. SAR data provides all-weather capability and is
        particularly useful during cloudy periods, while optical data offers
        spectral information crucial for crop discrimination. The standard
        widely adopted methodology must be followed for crop mapping,
        incorporating multi-temporal observations to capture crop phenology.
      </p>

      <p className="text-[18px] my-4">
        The classification procedure has to be performed for each district
        separately to account for local variations in cropping patterns,
        agricultural practices, and agro-climatic conditions. This district-wise
        approach ensures that regional characteristics are properly represented
        in the classification scheme. The outputs are to be verified extensively
        by superimposing on cloud-free optical data of appropriate months when
        the crop was at maximum vegetative phase, which typically provides the
        best spectral separability between different crop types. Field data
        points collected through ground surveys are used to check the
        classification performance and provide validation of the mapping
        accuracy.
      </p>

      <p className="text-[18px] my-4">
        It is to be ensured that commission errors (false positives, where
        non-crop pixels are classified as crop) are less than 10% and omission
        errors (false negatives, where crop pixels are missed) can be
        accommodated up to 20%. Commission errors are kept stricter because they
        lead to overestimation of crop area and yield, while some omission can
        be tolerated as it represents a conservative estimate. By adopting this
        strategy on mapping error control, the average crop health indicators
        represent the crop pixels more closely and reduce the contamination from
        non-crop pixels in the yield estimation process.
      </p>

      {/* INPUT DATA */}
      <h3 className="font-semibold text-[18px] mt-8">Input Data</h3>
      <p className="text-[18px] my-4">
        Basic input data for model development includes several key biophysical
        parameters that govern crop growth and development:
      </p>

      <ul className="list-disc list-inside mt-3 text-[17px] space-y-1 ml-4">
        <li>
          <span className="font-semibold">
            Fraction of absorbed photosynthetically active radiation (fAPAR):
          </span>{" "}
          Derived from satellite Derived from satellite vegetation indices, this
          parameter quantifies the radiation absorption capacity of the crop
          canopy throughout the growing season.
        </li>
        <li>
          <span className="font-semibold">
            Photosynthetically active radiation (PAR):
          </span>{" "}
          Obtained from meteorological data or reanalysis products, representing
          the incoming solar radiation available for photosynthesis.
        </li>
        <li>
          <span className="font-semibold">Radiation use efficiency (RUE):</span>{" "}
          A crop-specific parameter that may be calibrated using field
          experiments or derived from literature, representing the efficiency of
          converting absorbed radiation into biomass.
        </li>
        <li>
          <span className="font-semibold">Water scalar:</span> Derived from
          satellite-based vegetation water indices to account for moisture
          stress effects on crop growth.
        </li>
        <li>
          <span className="font-semibold">Harvest Index (HI):</span> A
          crop-specific parameter representing the ratio of grain yield to total
          above-ground biomass, typically obtained from field measurements or
          agricultural statistics.
        </li>
      </ul>

      {/* TABLE */}
      <div className="overflow-x-auto mt-6">
        <table className="min-w-full border border-gray-300 dark:border-border">
          <thead className="bg-gray-100 dark:bg-muted dark:text-foreground">
            <tr>
              <th className="border dark:border-border px-4 py-2 text-left font-semibold">
                Data / Product
              </th>
              <th className="border dark:border-border px-4 py-2 text-left font-semibold">
                Satellite / Ground
              </th>
              <th className="border dark:border-border px-4 py-2 text-left font-semibold">
                Sensor
              </th>
              <th className="border dark:border-border px-4 py-2 text-left font-semibold">
                Resolution
              </th>
              <th className="border dark:border-border px-4 py-2 text-left font-semibold">
                Source
              </th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td className="border dark:border-border px-4 py-2">
                Daily integrated Insolation (PAR)
              </td>
              <td className="border dark:border-border px-4 py-2">INSAT 3D</td>
              <td className="border dark:border-border px-4 py-2">Imager</td>
              <td className="border dark:border-border px-4 py-2">4 km</td>
              <td className="border dark:border-border px-4 py-2">MOSDAC</td>
            </tr>

            <tr className="bg-gray-50 dark:bg-card/60">
              <td className="border dark:border-border px-4 py-2">8-days composite FAPAR</td>
              <td className="border dark:border-border px-4 py-2">Terra / Sentinel 3</td>
              <td className="border dark:border-border px-4 py-2">MODIS / OLCI</td>
              <td className="border dark:border-border px-4 py-2">0.5 km / 0.3 km</td>
              <td className="border dark:border-border px-4 py-2">NASA-EARTHDATA / ESA</td>
            </tr>

            <tr>
              <td className="border dark:border-border px-4 py-2">
                8-days composite surface reflectance
              </td>
              <td className="border dark:border-border px-4 py-2">Terra / Sentinel 2</td>
              <td className="border dark:border-border px-4 py-2">MODIS / MSI</td>
              <td className="border dark:border-border px-4 py-2">0.5 km / 10-20 m</td>
              <td className="border dark:border-border px-4 py-2">
                NASA-EARTHDATA / DiCRA Data Catalogue
              </td>
            </tr>

            <tr className="bg-gray-50 dark:bg-card/60">
              <td className="border dark:border-border px-4 py-2">
                NDVI & LSWI during entire crop season
              </td>
              <td className="border dark:border-border px-4 py-2">Sentinel 2 / Landsat 8</td>
              <td className="border dark:border-border px-4 py-2">MSI / OLI</td>
              <td className="border dark:border-border px-4 py-2">10-20 m</td>
              <td className="border dark:border-border px-4 py-2">ESA / NASA-EARTHDATA</td>
            </tr>

            <tr>
              <td className="border dark:border-border px-4 py-2">
                Crop mask (5-30 meter) resolutions
              </td>
              <td className="border dark:border-border px-4 py-2">
                Sentinel 1 / Sentinel 2 / Landsat 8
              </td>
              <td className="border dark:border-border px-4 py-2">SAR / MSI / OLI</td>
              <td className="border dark:border-border px-4 py-2">20 m / 10 m / 30 m</td>
              <td className="border dark:border-border px-4 py-2"> DiCRA Data Catalogue</td>
            </tr>

            <tr className="bg-gray-50 dark:bg-card/60">
              <td className="border dark:border-border px-4 py-2">Crop Sowing Date</td>
              <td className="border dark:border-border px-4 py-2">
                Sentinel 1 / Sentinel 2 / Landsat 8
              </td>
              <td className="border dark:border-border px-4 py-2">SAR / MSI / OLI</td>
              <td className="border dark:border-border px-4 py-2">20 m / 10 m / 30 m</td>
              <td className="border dark:border-border px-4 py-2"> DiCRA Data Catalogue</td>
            </tr>

            <tr>
              <td className="border dark:border-border px-4 py-2">Harvest Index</td>
              <td className="border dark:border-border px-4 py-2">Ground Data (CCE)</td>
              <td className="border dark:border-border px-4 py-2">---</td>
              <td className="border dark:border-border px-4 py-2">District Level</td>
              <td className="border dark:border-border px-4 py-2">CCE Data</td>
            </tr>

            <tr className="bg-gray-50 dark:bg-card/60">
              <td className="border dark:border-border px-4 py-2">Daily Tmin and Tmax</td>
              <td className="border dark:border-border px-4 py-2">Gridded Data</td>
              <td className="border dark:border-border px-4 py-2">---</td>
              <td className="border dark:border-border px-4 py-2">0.5° × 0.5° / 5 km Grid</td>
              <td className="border dark:border-border px-4 py-2">
                IMD Pune Website / WRF short-range forecast of SAC
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-[18px] my-4">
        These parameters will be integrated in a modeling framework for yield
        estimation at the pixel level, which can then be aggregated to field,
        village, district, or regional scales as required.
      </p>

      {/* ALGORITHMS */}
      <h2 className="text-xl font-semibold mt-8">ALGORITHMS</h2>

      <h3 className="font-semibold text-[18px] mt-6">
        1. Crop Biomass Estimation
      </h3>

      <p className="text-[18px] my-4">
        Biomass accumulation is the fundamental process underlying crop yield
        formation. Biomass is a function of the total photosynthetically active
        radiation (PAR) available to the crop and the ability of the plant to
        absorb (fAPAR) this radiation and convert it into dry matter through
        radiation use efficiency (RUE). This relationship is based on the
        Monteith efficiency equation, which has been widely validated across
        different crops and environments.
      </p>
      <p className="text-[18px]">
        Radiation Use Efficiency represents the capacity of the plant to convert
        intercepted radiation into dry matter, typically expressed in grams of
        dry matter per megajoule of intercepted PAR. The RUE varies among crop
        species and can be affected by environmental stresses such as water
        deficit, nutrient limitations, and temperature extremes. The biomass is
        calculated by integrating the daily biomass accumulation over the entire
        growing season from the following equation:
      </p>

      {/* EQUATION BLOCK */}
      <div className="text-[18px] my-6 text-center" style={{fontFamily: "Space Mono, monospace", color:"#C47B55"}}>
        <span>Biomass</span>
        <span className="mx-2">=</span>
        <span>RUE</span>
        <span className="ml-1 text-sm">max</span>

        <div className="inline-block text-sm text-center align-middle mr-2">
          <div className="leading-none">Harvest</div>
          <div className="text-2xl leading-none">Σ</div>
          <div className="leading-none">Sowing</div>
        </div>

        <span className="text-[18px]">(PAR × FAPAR × WS × TS)</span>
      </div>

      <p className="text-[18px] my-4 text-center" style={{fontFamily: "Space Mono, monospace", color:"#C47B55"}}>
        Biomass = Σ (PAR × fAPAR × RUE × W Scalar × T Scalar)
      </p>

      <p className="text-[18px]">
        where the summation is performed over all days of the growing season,
        and environmental scalars (water and temperature) modify the potential
        RUE under stress conditions.
      </p>
      <h3 className="font-semibold text-[18px] mt-6">
        2. Crop Yield Estimation
      </h3>

      <p className="text-[18px] my-4">
        Yield represents the economic output of the crop and is a function of
        net dry matter (total biomass) and the harvest index (HI) of the crop.
        The harvest index is a dimensionless ratio representing the partitioning
        of assimilates between grain (or other economic product) and vegetative
        structures. It varies among crop varieties, management practices, and
        environmental conditions during the critical grain-filling period.
      </p>
      <p className="text-[18px] my-4">
        Harvest index is the ratio of crop grain yield to total crop biomass
        (including both grain and vegetative components such as stems, leaves,
        and roots). For most cereal crops, HI typically ranges from 0.3 to 0.5,
        meaning that 30-50% of the total biomass is partitioned to grain. Modern
        high-yielding varieties generally have higher harvest indices compared
        to traditional varieties. The crop yield is calculated from the
        following equation:
      </p>

      {/* EQUATION BLOCK */}

      <p className="text-[18px] mt-2 text-center"  style={{fontFamily: "Space Mono, monospace", color:"#C47B55"}}>
        Yield = Biomass × Harvest Index (HI)
      </p>
      <p className="text-[18px] mt-2 ">where :</p>
      <p className="text-[18px] mt-2 my-4"  style={{fontFamily: "Space Mono, monospace", color:"#C47B55"}}>
        HI = Economic Yield / Biological Yield
      </p>

      <p className="text-[18px]">
        The biological yield refers to the total above-ground biomass, while
        economic yield refers to the harvested grain or product. This approach
        allows for the separation of biomass production (which can be monitored
        through remote sensing) and harvest index (which is crop-specific and
        relatively stable for a given variety and management system).
      </p>

      <h3 className="font-semibold text-[18px] mt-6">
        3. Photosynthetically Active Radiation (PAR)
      </h3>

      <p className="text-[18px] my-4">
        Photosynthetically active radiation (PAR) is the spectral range of solar
        radiation from 400 to 700 nanometers that photosynthetic organisms,
        particularly green plants, are able to use in the process of
        photosynthesis. This waveband corresponds to the visible light spectrum
        and represents the energy source driving all photosynthetic activity
        and, consequently, crop growth.
      </p>
      <p className="text-[18px] my-4">
        PAR typically represents about 45-50% of the total incoming solar
        radiation, with the exact proportion varying slightly with atmospheric
        conditions, solar angle, and cloud cover. PAR is calculated on a daily
        basis using insolation data from meteorological stations, reanalysis
        products, or satellite-derived estimates. The conversion from total
        solar radiation to PAR is accomplished using an empirically derived
        coefficient:
      </p>

      {/* EQUATION BLOCK */}

      <p className="text-[18px] mt-2 text-center" style={{fontFamily: "Space Mono, monospace", color:"#C47B55"}}>
        PAR = Daily Surface Insolation × 0.48
      </p>

      <p className="text-[18px] my-4">
        The coefficient 0.48 represents the approximate fraction of total solar
        radiation that falls within the photosynthetically active range. Daily
        PAR values are accumulated over the growing season to determine the
        total radiation available to the crop for biomass production. Spatial
        variation in PAR across the study area should be considered,
        particularly in regions with complex topography or significant
        variations in cloud cover.
      </p>
      <h3 className="font-semibold text-[18px] mt-6">
        4. Fraction of Absorbed Photosynthetically Active Radiation (fAPAR)
      </h3>

      <p className="text-[18px] my-4">
        The fAPAR quantifies the fraction of the incoming solar radiation in the
        photosynthetically active spectral range (400-700 nm) that is absorbed
        by live green leaves for the photosynthesis activity. It refers only to
        the green and alive elements of the canopy and excludes radiation
        absorbed by non-photosynthetic components such as stems, dead leaves, or
        soil background.
      </p>
      <p className="text-[18px] my-4">
        The fAPAR characterizes the energy absorption capacity of the vegetation
        canopy and is directly related to canopy structure parameters such as
        leaf area index (LAI), leaf angle distribution, and canopy architecture.
        It is a basic physiological variable describing the vegetation structure
        and related material and energy exchange processes between the land
        surface and the atmosphere. The fAPAR varies dynamically throughout the
        growing season, increasing as the canopy develops, reaching a maximum
        during full canopy cover, and declining during senescence.
      </p>
      <p className="text-[18px] my-4">
        It is an important parameter for estimating plant biomass production and
        is routinely derived from satellite vegetation indices such as NDVI
        (Normalized Difference Vegetation Index) or EVI (Enhanced Vegetation
        Index). The relationship between vegetation indices and fAPAR has been
        established through field measurements and radiative transfer modeling.
        Time-series of fAPAR derived from satellite observations allow for the
        monitoring of canopy development and the detection of stress conditions
        that may reduce the radiation absorption capacity of the crop.
      </p>

      <h3 className="font-semibold text-[18px] mt-6">
        5. Water Scalar using LSWI
      </h3>

      <p className="text-[18px] my-4">
        Water availability is often a critical limiting factor for crop growth,
        particularly in rain-fed agricultural systems or during drought periods.
        The LSWI (Land Surface Water Index) has been used to quantify canopy
        water stress in the model and incorporate the effect of moisture stress
        on plant growth and biomass accumulation.
      </p>
      <p className="text-[18px] my-4">
        The LSWI index is computed from the near-range infrared band and
        shortwave infrared (SWIR) region around 2120 nm of the electromagnetic
        spectrum. The SWIR band is particularly sensitive to water content in
        vegetation because water strongly absorbs radiation in this spectral
        region. This index is sensitive to the total amount of liquid water in
        the vegetation canopy and also responds to soil moisture in the
        background, particularly when canopy cover is incomplete.
      </p>

      {/* EQUATION BLOCK */}

      <p className="text-[18px] mt-2 text-center" style={{fontFamily: "Space Mono, monospace", color:"#C47B55"}}>
        LSWI = (NIR - SWIR) / (NIR + SWIR)
      </p>
      <p className="text-[18px] mt-2">Where:</p>
      <ul className="list-disc list-inside mt-3 text-[17px] space-y-1 my-4 ml-4">
        <li>
          NIR = Reflectance in Near Infrared band (typically around 850 nm)
        </li>
        <li>
          SWIR = Reflectance in Shortwave Near Infrared band (around 2120 nm)
        </li>
      </ul>

      <p className="text-[18px] my-4">
        High LSWI values indicate well-watered conditions with high vegetation
        water content, while low or negative values suggest water stress. The
        temporal dynamics of LSWI throughout the growing season can reveal the
        onset, duration, and seve
      </p>
      <p className="font-semibold text-[18px]">Water Scalar:</p>
      <p className="text-[18px] my-4">
        The estimated LSWI is used further in deriving the water stress scalar,
        which modifies the potential radiation use efficiency under
        water-limited conditions. The water scalar ranges from 0 (extreme
        stress) to 1 (no stress):
      </p>
      <p className="text-[18px] mt-2 text-center" style={{fontFamily: "Space Mono, monospace", color:"#C47B55"}}>
        W Scalar = (1 + LSWI) / (1 + LSWImax)
      </p>
      <p className=" text-[18px] my-4">
        Where LSWImax represents the maximum LSWI value observed for the crop
        during the growing season or across multiple years, indicating optimal
        water conditions. This normalization approach ensures that the water
        scalar appropriately scales the crop growth in proportion to water
        availability. When water is not limiting, the scalar approaches 1.0 and
        RUE operates at its potential value. Under drought conditions, the
        scalar decreases, reducing effective RUE and biomass accumulation
        accordingly.
      </p>

      <h3 className="font-semibold text-[18px] mt-6">6. Temperature Stress</h3>

      <p className="text-[18px] my-4">
        Temperature is another critical environmental factor affecting crop
        growth, development, and yield formation. Both sub-optimal low
        temperatures and excessive high temperatures can reduce crop
        productivity by affecting physiological processes such as
        photosynthesis, respiration, and assimilate partitioning.
      </p>
      <p className="text-[18px] my-4">
        Temperature stress (T stress) is estimated at each time step using
        relationships between crop growth and temperature that account for the
        crop-specific optimal temperature range. Most crops have a
        characteristic temperature response curve with minimum, optimal, and
        maximum thresholds. The temperature scalar typically equals 1.0 when
        temperatures are within the optimal range and decreases as temperatures
        deviate from this range, using the equation given:
      </p>

      {/* EQUATION BLOCK */}

      <div className="text-center my-6" style={{fontFamily: "Space Mono, monospace", color:"#C47B55"}}>
        <div className="text-[18px] inline-block">
          T<sub>stress</sub>
          <span className="mx-2 font-normal">=</span>
        </div>

        <div className="inline-block align-middle">
          {/* Numerator */}
          <div className="border-b border-black dark:border-foreground px-2 pb-1 text-[18px]">
            (
            <span className="text-[18px]">
              T − T<sub>min</sub>
            </span>
            )(
            <span>
              T − T<sub>max</sub>
            </span>
            )
          </div>

          {/* Denominator */}
          <div className="pt-1 text-[18px]">
            [(
            <span className="text-[18px]">
              T − T<sub>min</sub>
            </span>
            )(
            <span className="text-[18px]">
              T − T<sub>max</sub>
            </span>
            ) − (
            <span className="text-[18px]">
              <sub>opt</sub>T − T
            </span>
            )
            <span >
              <sup>2</sup>
            </span>
            ]
          </div>
        </div>
      </div>
      <h3 className="font-semibold text-[18px] mt-6">
        7. Radiation Use Efficiency (RUE)
      </h3>

      <p className="text-[18px] my-4">
        Plant biomass production can be modeled as a linear function of
        intercepted photosynthetically active radiation (PAR), as demonstrated
        in numerous field experiments across different crops and environments.
        The slope of the relationship between accumulated intercepted PAR and
        cumulative biomass represents the radiation use efficiency.
      </p>
      <p className="text-[18px]">
        The RUE is approximately constant for forests and natural ecosystems
        when growing under non-stressed conditions, and is particularly stable
        for crops when growth is not limited by environmental constraints such
        as water deficit, nutrient deficiency, or temperature stress. This
        constancy of RUE under optimal conditions is the foundation for remote
        sensing-based crop yield models.
      </p>
      <p className="text-[18px] my-4">
        Radiation-use efficiency (RUE) is formally defined as the ratio of dry
        matter produced per unit of radiant energy intercepted or absorbed by
        the canopy in its production. It is typically expressed in units of
        grams of dry matter per megajoule of intercepted PAR (g DM/MJ PAR).
        Because efficiency should technically be dimensionless, the alternative
        term "dry matter: radiation quotient" was suggested in the literature;
        however, RUE terminology is used widely and is considered a useful and
        practical tool for simulating crop growth.
      </p>
      <p className="text-[18px] my-4">
        RUE values are crop-specific and must be determined through calibration
        using field experiments or derived from published literature for the
        specific crops being modeled. Typical RUE values for major crops range
        from 2.5 to 4.0 g DM/MJ PAR under optimal conditions. The actual RUE
        achieved in the field is modified by environmental stress factors
        (water, temperature, nutrients), which is accounted for in the model
        through the stress scalars described previously.
      </p>
    </div>
  );
};

export default Methodology;
