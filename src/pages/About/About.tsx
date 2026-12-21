import React from 'react';

const About: React.FC = () => {
  return (
    <div className="prose w-full text-gray-700 dark:text-gray-300">
      <h2 className="text-xl font-semibold mb-1">Introduction</h2>
      <p className="font-medium text-[18px]">
        The Data in Climate Resilient Agriculture (DICRA) initiative is a
        pioneering collaboration between the United Nations Development
        Programme (UNDP), the Ministry of Agriculture and Farmers’ Welfare, and
        the Government of India. Launched with the vision of leveraging
        data-driven approaches for sustainable farming, DICRA is focused on
        strengthening India’s agricultural sector to be more resilient against
        climate shocks, environmental challenges, and market volatility.
      </p>
      <p className="font-medium text-[18px]">
        India, with its vast agrarian economy, faces the dual challenge of
        feeding a large population while safeguarding natural resources for
        future generations. Climate change adds an extra layer of vulnerability,
        making smallholder farmers particularly at risk. This is where DICRA
        steps in, using data as a strategic asset to inform better decisions,
        enhance productivity, and ensure sustainability.
      </p>

      <h2 className="text-xl font-semibold mb-1 mt-6">What is DICRA?</h2>
      <p className="font-medium text-[18px]">
        DICRA, or <strong>Data in Climate Resilient Agriculture</strong>, is an
        initiative designed to collect, analyze, and disseminate agricultural
        and climate-related data to improve resilience at the grassroots level.
        It works as a public digital good, providing policymakers, researchers,
        and farmers with access to real-time insights about weather, soil, water
        availability, and crop performance.
      </p>
      <p className="font-medium text-[18px]">
        By integrating multiple data streams, including satellite imagery,
        weather forecasts, soil health records, and local community knowledge,
        DICRA builds a holistic picture of agricultural conditions. This
        empowers farmers with evidence-based recommendations on crop selection,
        irrigation planning, and risk mitigation strategies.
      </p>

      <h2 className="text-xl font-semibold mb-1 mt-6">Role of UNDP in India</h2>
      <p className="font-medium text-[18px]">
        The United Nations Development Programme (UNDP) has been working in
        India for decades, supporting inclusive growth, sustainable development,
        and poverty reduction. In the context of agriculture and climate
        resilience, UNDP plays a pivotal role in bringing together international
        expertise, technology, and partnerships to strengthen India’s national
        programs.
      </p>
      <p className="font-medium text-[18px]">
        UNDP’s involvement ensures that DICRA aligns with the United Nations
        Sustainable Development Goals (SDGs), particularly SDG 2 (Zero Hunger),
        SDG 13 (Climate Action), and SDG 15 (Life on Land). Its role extends
        from technical support and policy advocacy to building capacity among
        local communities and institutions.
      </p>

      <h2 className="text-xl font-semibold mb-1 mt-6">PM-Y in India</h2>
      <p className="font-medium text-[18px]">
        The <strong>Pradhan Mantri Krishi Sinchai Yojana (PM-KSY)</strong> and
        related Prime Minister-led agricultural missions collectively referred
        to as <strong>PM-Y</strong> programs, aim to transform Indian
        agriculture by making it more efficient, productive, and sustainable.
        These flagship initiatives emphasize improved irrigation facilities,
        water-use efficiency, and climate-smart practices that directly benefit
        small and marginal farmers.
      </p>
      <p className="font-medium text-[18px]">
        PM-Y also aligns with India’s broader rural development agenda,
        including increasing farmers’ incomes, reducing risk through crop
        insurance, and promoting agri-tech innovation. DICRA complements PM-Y by
        adding a strong data layer to monitor progress, identify gaps, and
        ensure targeted interventions.
      </p>

      <h2 className="text-xl font-semibold mb-1 mt-6">Why DICRA Matters</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>
          <strong>Climate Resilience:</strong> Helps farmers adapt to erratic
          rainfall, rising temperatures, and extreme weather.
        </li>
        <li>
          <strong>Data-Driven Policy:</strong> Provides governments with
          reliable data to design better agricultural policies and subsidy
          schemes.
        </li>
        <li>
          <strong>Farmer Empowerment:</strong> Ensures timely advisories that
          enable farmers to make informed decisions about cropping and
          irrigation.
        </li>
        <li>
          <strong>Sustainability:</strong> Promotes water conservation, soil
          health, and eco-friendly farming practices.
        </li>
      </ul>

      <h2 className="text-xl font-semibold mb-1 mt-6">Long-Term Impact</h2>
      <p className="font-medium text-[18px]">
        Over time, DICRA is expected to become a cornerstone of India’s
        agricultural strategy, fostering resilience at multiple levels, from
        individual farmers to state and national policy frameworks. By
        strengthening data ecosystems, the initiative will help India meet its
        climate commitments, reduce vulnerability, and accelerate the transition
        towards sustainable food systems.
      </p>
      <p className="font-medium text-[18px]">
        Its integration with UNDP’s global expertise and India’s flagship PM-Y
        programs creates a unique model for public-private-community
        partnership. This model has the potential to be replicated in other
        developing countries facing similar agricultural and climate challenges.
      </p>

      <h2 className="text-xl font-semibold mb-1 mt-6">Conclusion</h2>
      <p className="font-medium text-[18px]">
        DICRA represents more than just a data initiative. It is a symbol of
        India’s commitment to climate-smart agriculture and inclusive
        development. With UNDP’s technical support and the strong policy backing
        of the Government of India and PM-Y programs, DICRA is poised to empower
        millions of farmers, enhance livelihoods, and safeguard the environment
        for future generations.
      </p>
      <p className="font-medium text-[18px]">
        In an era where agriculture faces unprecedented challenges, DICRA
        underscores the importance of harnessing data, technology, and
        partnerships to secure a more resilient and food-secure future for
        India.
      </p>
    </div>
  );
};

export default About;
