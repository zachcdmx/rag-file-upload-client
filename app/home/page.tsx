'use client';

import { useState } from 'react';

export default function ResumePage() {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const experiences = [
    {
      id: 'dow-jones',
      title: 'Dow Jones — Software Engineer (SEO & Paywall)',
      period: '2024 – Present',
      content: `I work on internal SEO tooling for The Wall Street Journal, helping improve search visibility and editorial workflows. A big part of my role is turning loosely defined editorial requests into concrete engineering requirements that teams can actually build against.

Previously, I contributed to WSJ and MarketWatch paywall logic and subscription access systems. I work closely with editorial, product, and platform teams as part of ongoing digital publishing modernization efforts.`
    },
    {
      id: 'wbd',
      title: 'Warner Bros. Discovery — Software Engineer',
      period: '2023 – 2024',
      content: `I supported CI/CD and deployment workflows for large, multi-region monorepos powering Discovery+ and other WBD streaming platforms. I also built internal Appium 2.0 wrappers that made it easier for QA teams to test OTT and device-based applications.

This work happened during the Discovery → WBD merger, which meant close collaboration across platform, QA, and product teams while keeping systems stable and shipping.`
    },
    {
      id: 'dmn',
      title: 'Dallas Morning News — Backend / Infrastructure Engineer',
      period: '2023',
      content: `I built a serverless analytics pipeline (webhooks → Lambda → Grafana) for ArcXP content events, giving the newsroom clear visibility into publishing activity.

This involved designing ingestion, processing, and structured logging flows based on real editorial and audience needs, and working closely with newsroom and product stakeholders to make sure the data actually answered useful questions.`
    },
    {
      id: 'coops',
      title: 'Les Coops (French-Canadian Newspaper) — API Developer',
      period: '2019 – 2020',
      content: `I built Node.js APIs for the paper's CMS and publishing platform, integrating with ArcXP services. The focus was on supporting digital newsroom workflows and modernizing editorial tooling while collaborating with distributed teams across Canada and LATAM.`
    },
    {
      id: 'startup',
      title: 'Startup (Mexico City) — Full-Stack Engineer',
      period: '2021 – 2022',
      content: `I helped rebuild a live trivia application from Ruby on Rails to Node.js, leading backend development and AWS infrastructure work. I implemented real-time functionality with WebSockets and designed CI/CD pipelines end to end.

In a small startup environment, I often acted as the bridge between business goals and engineering execution, reducing confusion and rework.`
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-6 text-white">
            <h1 className="text-3xl font-bold">Zach Irlbeck</h1>
            <p className="text-blue-100 text-lg mt-2">Backend / Platform Engineer — Media Tech & Digital Publishing</p>
          </div>

          <div className="p-8">
            {/* About Me */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">About Me</h2>
              <p className="text-gray-700 leading-relaxed">
                I'm a backend-focused software engineer with 5+ years of experience building APIs, serverless systems, and deployment pipelines for large media organizations. Most of my work lives at the intersection of engineering, editorial, and product — translating real newsroom and business needs into reliable, understandable systems.
              </p>
              <p className="text-gray-700 leading-relaxed mt-4">
                I've worked with teams at Dow Jones (WSJ), Dallas Morning News, Warner Bros. Discovery, and ArcXP-powered newsrooms, helping modernize publishing platforms, paywalls, SEO tooling, and analytics pipelines. I'm known for being calm under ambiguity, communicating clearly, and getting things shipped.
              </p>
            </section>

            {/* What I Work With */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">What I Work With</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Languages & Frameworks</h3>
                  <p className="text-gray-700 text-sm">Node.js, TypeScript, Express</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Cloud & Infra</h3>
                  <p className="text-gray-700 text-sm">AWS (Lambda, S3, API Gateway, CloudWatch), Docker, ECR</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">CI/CD</h3>
                  <p className="text-gray-700 text-sm">GitHub Actions, Jenkins</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Observability</h3>
                  <p className="text-gray-700 text-sm">Grafana, BetterStack</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Frontend (when needed)</h3>
                  <p className="text-gray-700 text-sm">React, Next.js</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Publishing Tech</h3>
                  <p className="text-gray-700 text-sm">ArcXP, paywalls, SEO tooling</p>
                </div>
              </div>
            </section>

            {/* Experience */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Experience</h2>
              <div className="space-y-4">
                {experiences.map((exp) => (
                  <div key={exp.id} className="border border-gray-200 rounded-lg">
                    <button
                      onClick={() => toggleSection(exp.id)}
                      className="w-full px-6 py-4 text-left hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">{exp.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{exp.period}</p>
                        </div>
                        <div className="text-gray-400">
                          {expandedSections.has(exp.id) ? '−' : '+'}
                        </div>
                      </div>
                    </button>
                    {expandedSections.has(exp.id) && (
                      <div className="px-6 pb-4">
                        <div className="pt-4 border-t border-gray-100">
                          {exp.content.split('\n\n').map((paragraph, idx) => (
                            <p key={idx} className="text-gray-700 leading-relaxed mb-3 last:mb-0">
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Project Highlights */}
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Project Highlights</h2>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Internal SEO tooling for WSJ editorial teams</li>
                <li>Paywall and subscription logic for WSJ and MarketWatch</li>
                <li>ArcXP content ingestion and analytics pipelines for multiple newsrooms</li>
                <li>S3 → Lambda → ArcXP serverless image and content processing</li>
                <li>High-availability CI/CD systems for WBD streaming infrastructure</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}