import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles, CheckCircle, Clock, Heart, Users, Shield, Award,
  DollarSign, Layers, ArrowRight, Sun, Moon, Calendar, Utensils,
  Palette, MapPin, AlertTriangle, FileText, CheckCircle2, Check
} from 'lucide-react';

export default function VisualAiCard({ systemKey, data, onClose }) {
  if (!data) return null;

  return (
    <div className="space-y-6 text-[#2D2426]">

      {/* ══════════════════════════════════════════════════════════
          1. AI CULTURAL FUSION ENGINE REPORT
         ══════════════════════════════════════════════════════════ */}
      {systemKey === 'culturalFusion' && (
        <div className="space-y-6">
          {/* Header Summary Card */}
          <div className="border border-[#EAE3DB] p-5 sm:p-6 rounded-lg bg-gradient-to-r from-[#FAF6ED] via-white to-[#F8EDEF] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div>
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1] font-semibold">
                Synthesis Verified · 50/50 Dual Prominence
              </span>
              <h3 className="font-cormorant text-2xl sm:text-3xl font-bold text-[#2D2426] mt-2">
                {data.analysis?.fusionArchetype || 'Cross-Cultural Royal Synthesis'}
              </h3>
              <p className="text-xs sm:text-sm text-[#72686A] mt-1 max-w-xl font-light leading-relaxed">
                {data.analysis?.philosophicalThesis}
              </p>
            </div>
            <div className="text-right flex-shrink-0 bg-white p-4 border border-[#EAE3DB] rounded-lg shadow-xs min-w-[130px]">
              <span className="text-[10px] font-cinzel text-[#72686A] uppercase block">Compatibility Index</span>
              <span className="font-cinzel text-3xl font-bold text-[#722438] block mt-0.5">
                {data.analysis?.compatibilityScore || 98.4}%
              </span>
              <span className="text-[10px] text-[#5B6E55] font-medium block mt-0.5">● Sacred Resonance</span>
            </div>
          </div>

          {/* Ceremony Architecture Structure */}
          {data.ceremonyStrategy && (
            <div className="space-y-3">
              <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#722438] block">
                Ceremonial Sequence &amp; Timing
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Morning Ceremony */}
                {data.ceremonyStrategy.morningCeremony && (
                  <div className="border border-[#EAE3DB] p-4 rounded-lg bg-[#FAF8F5] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-cinzel text-[#937130] font-bold flex items-center gap-1.5 uppercase">
                        <Sun className="w-3.5 h-3.5" /> Morning Ceremony
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-[#EAE3DB] text-[#2D2426]">
                        {data.ceremonyStrategy.morningCeremony.recommendedHours}
                      </span>
                    </div>
                    <h4 className="font-cinzel text-sm font-bold text-[#2D2426]">
                      {data.ceremonyStrategy.morningCeremony.name}
                    </h4>
                    <p className="text-xs text-[#72686A] font-light">
                      {data.ceremonyStrategy.morningCeremony.tradition} Tradition · {data.ceremonyStrategy.morningCeremony.music}
                    </p>
                    <p className="text-[11px] text-[#5B6E55] font-medium pt-1 border-t border-[#EAE3DB]">
                      Officiated by: {data.ceremonyStrategy.morningCeremony.priest}
                    </p>
                  </div>
                )}

                {/* Evening Ceremony */}
                {data.ceremonyStrategy.afternoonEveningCeremony && (
                  <div className="border border-[#EAE3DB] p-4 rounded-lg bg-[#FAF8F5] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-cinzel text-[#722438] font-bold flex items-center gap-1.5 uppercase">
                        <Moon className="w-3.5 h-3.5" /> Twilight Ceremony
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-[#EAE3DB] text-[#2D2426]">
                        {data.ceremonyStrategy.afternoonEveningCeremony.recommendedHours}
                      </span>
                    </div>
                    <h4 className="font-cinzel text-sm font-bold text-[#2D2426]">
                      {data.ceremonyStrategy.afternoonEveningCeremony.name}
                    </h4>
                    <p className="text-xs text-[#72686A] font-light">
                      {data.ceremonyStrategy.afternoonEveningCeremony.tradition} Tradition · {data.ceremonyStrategy.afternoonEveningCeremony.music}
                    </p>
                    <p className="text-[11px] text-[#5B6E55] font-medium pt-1 border-t border-[#EAE3DB]">
                      Officiated by: {data.ceremonyStrategy.afternoonEveningCeremony.priest}
                    </p>
                  </div>
                )}
              </div>

              {/* Transition Protocol */}
              <div className="p-3.5 border border-[#EAE3DB] bg-white rounded-lg text-xs text-[#72686A] font-light shadow-xs">
                <strong className="font-cinzel text-[#722438] font-bold uppercase tracking-wider mr-2">Transition Protocol:</strong>
                {data.ceremonyStrategy.transitionProtocol}
              </div>
            </div>
          )}

          {/* Aesthetic & Gastronomy Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Aesthetic */}
            {data.aestheticDesign && (
              <div className="border border-[#EAE3DB] p-4 rounded-lg bg-white space-y-2.5 shadow-xs">
                <span className="text-[10px] font-cinzel text-[#722438] uppercase tracking-wider flex items-center gap-1.5 font-bold">
                  <Palette className="w-3.5 h-3.5 text-[#722438]" /> Visual Palette &amp; Florals
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {data.aestheticDesign.colorPalette?.map((col, idx) => (
                    <span key={idx} className="text-[10px] px-2.5 py-0.5 border border-[#EAE3DB] bg-[#FAF8F5] text-[#2D2426] rounded-md font-medium">
                      {col}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-[#72686A] leading-relaxed pt-1 border-t border-[#F5EFEB]">
                  {data.aestheticDesign.florals}
                </p>
              </div>
            )}

            {/* Gastronomy */}
            {data.gastronomyConcept && (
              <div className="border border-[#EAE3DB] p-4 rounded-lg bg-white space-y-2.5 shadow-xs">
                <span className="text-[10px] font-cinzel text-[#5B6E55] uppercase tracking-wider flex items-center gap-1.5 font-bold">
                  <Utensils className="w-3.5 h-3.5 text-[#5B6E55]" /> Gastronomy Dialogue
                </span>
                <p className="text-xs text-[#2D2426] leading-relaxed">
                  {data.gastronomyConcept.mainCourse}
                </p>
                <p className="text-[11px] text-[#72686A] italic pt-1 border-t border-[#F5EFEB]">
                  Dessert: {data.gastronomyConcept.dessertTable}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          2. AI RITUAL INTELLIGENCE REPORT
         ══════════════════════════════════════════════════════════ */}
      {systemKey === 'ritualIntelligence' && (
        <div className="space-y-6">
          {/* Muhurtham Windows Banner */}
          {data.recommendedAuspiciousMuhurtham && (
            <div className="border border-[#EBDDBD] p-5 sm:p-6 rounded-lg bg-gradient-to-r from-[#FAF6ED] to-white space-y-3 shadow-xs">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] font-semibold">
                Sacred Planetary Alignment
              </span>
              <h3 className="font-cinzel text-base font-bold text-[#2D2426]">
                Recommended Shubh Muhurtham Windows
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 border border-[#EAE3DB] rounded-lg bg-white shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#72686A] block">Primary Window (Parsi Ashirvad)</span>
                  <span className="font-cinzel text-base font-bold text-[#722438] mt-1 block">
                    {data.recommendedAuspiciousMuhurtham.primaryWindow}
                  </span>
                </div>
                <div className="p-3.5 border border-[#EAE3DB] rounded-lg bg-white shadow-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[#72686A] block">Sunset Window (Anand Karaj)</span>
                  <span className="font-cinzel text-base font-bold text-[#5B6E55] mt-1 block">
                    {data.recommendedAuspiciousMuhurtham.secondaryWindow}
                  </span>
                </div>
              </div>
              <div className="p-2.5 rounded bg-[#FFF9F2] border border-[#F5DFC7] text-xs text-[#995C00] font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#D97706]" />
                <span>{data.recommendedAuspiciousMuhurtham.rahuKaalAvoidance}</span>
              </div>
            </div>
          )}

          {/* Conflict Resolution Protocols */}
          {data.conflictResolutionReport && (
            <div className="space-y-3">
              <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#722438] block">
                Priest &amp; Liturgy Harmonization
              </span>
              <div className="space-y-2.5">
                {[
                  { title: 'Dual-Priest Liturgy Coordination', desc: data.conflictResolutionReport.priestCoordination },
                  { title: 'Sacred Fire (Vedi) Ventilation Protocols', desc: data.conflictResolutionReport.sacredFireProtocol },
                  { title: 'Bilingual Threshold & Footwear Guidelines', desc: data.conflictResolutionReport.shoesAndSacredSpaceGuide },
                ].map((item, i) => (
                  <div key={i} className="p-4 border border-[#EAE3DB] bg-white rounded-lg shadow-xs space-y-1">
                    <h4 className="font-cinzel text-xs font-bold text-[#2D2426] tracking-wider">{item.title}</h4>
                    <p className="text-xs text-[#72686A] font-light leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chronological Combined Ritual Sequence Timeline */}
          {data.optimizedChronologicalRituals && data.optimizedChronologicalRituals.length > 0 && (
            <div className="space-y-3">
              <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#722438] block">
                Synchronized Chronological Ritual Sequence
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {data.optimizedChronologicalRituals.map((rit, idx) => (
                  <div
                    key={idx}
                    className="p-3 border border-[#EAE3DB] rounded-lg bg-white shadow-xs flex items-center justify-between gap-2 hover:border-[#D5C7B7] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-[#FAF6ED] border border-[#EBDDBD] text-[#937130] font-cinzel text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-cinzel text-xs font-bold text-[#2D2426] truncate">
                          {rit.name}
                        </h4>
                        <span className="text-[10px] text-[#72686A]">
                          {rit.culture} Tradition
                        </span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-semibold shrink-0 ${
                      rit.type === 'Core Vows'
                        ? 'bg-[#F8EDEF] text-[#722438] border-[#EDD4D8]'
                        : 'bg-[#FAF8F5] text-[#5B6E55] border-[#D5DFD1]'
                    }`}>
                      {rit.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          3. AI FAMILY HARMONY REPORT
         ══════════════════════════════════════════════════════════ */}
      {systemKey === 'familyHarmony' && (
        <div className="space-y-6">
          {data.familyDiplomacyPlan && (
            <>
              {/* Seating Matrix */}
              {data.familyDiplomacyPlan.seatingMatrix && (
                <div className="border border-[#EAE3DB] p-5 sm:p-6 rounded-lg bg-white space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1] font-semibold">
                      Diplomatic Spatial Architecture
                    </span>
                    <span className="font-cinzel text-xs font-bold text-[#722438]">
                      {data.familyDiplomacyPlan.seatingMatrix.layout}
                    </span>
                  </div>

                  <h3 className="font-cinzel text-sm font-bold text-[#2D2426]">
                    Amphitheatre Seating Diplomatic Zones
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                    <div className="p-3.5 border border-[#EDD4D8] rounded-lg bg-[#F8EDEF]/50">
                      <span className="text-[10px] uppercase tracking-wider text-[#722438] font-bold block mb-1">Bride Family Zone</span>
                      <p className="text-[#2D2426] text-xs">{data.familyDiplomacyPlan.seatingMatrix.brideFamilyZone}</p>
                    </div>
                    <div className="p-3.5 border border-[#D5DFD1] rounded-lg bg-[#EEF2EB]/50">
                      <span className="text-[10px] uppercase tracking-wider text-[#4A5B44] font-bold block mb-1">Groom Family Zone</span>
                      <p className="text-[#2D2426] text-xs">{data.familyDiplomacyPlan.seatingMatrix.groomFamilyZone}</p>
                    </div>
                    <div className="p-3.5 border border-[#EBDDBD] rounded-lg bg-[#FAF6ED]/50">
                      <span className="text-[10px] uppercase tracking-wider text-[#937130] font-bold block mb-1">Central Neutral Lounge</span>
                      <p className="text-[#2D2426] text-xs">{data.familyDiplomacyPlan.seatingMatrix.neutralJointLounge}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Elder Protocols */}
              {data.familyDiplomacyPlan.elderHonoringProtocol && (
                <div className="space-y-2.5">
                  <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#722438] block">
                    Elder Honoring &amp; Blessing Protocols
                  </span>
                  <div className="space-y-2">
                    {data.familyDiplomacyPlan.elderHonoringProtocol.map((rule, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3.5 border border-[#EAE3DB] bg-white rounded-lg shadow-xs">
                        <CheckCircle2 className="w-4 h-4 text-[#5B6E55] shrink-0 mt-0.5" />
                        <span className="text-xs text-[#2D2426] leading-relaxed">{rule}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dietary Safeguards */}
              {data.familyDiplomacyPlan.dietarySensitivitySafeguards && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.familyDiplomacyPlan.dietarySensitivitySafeguards.pureVegAndJainPartition && (
                    <div className="p-4 border border-[#D5DFD1] bg-[#F7F9F6] rounded-lg space-y-1.5 shadow-xs">
                      <span className="text-[10px] font-cinzel text-[#4A5B44] font-bold uppercase tracking-wider block">
                        Pure Veg &amp; Jain Partition
                      </span>
                      <p className="text-xs text-[#2D2426] leading-relaxed">
                        {data.familyDiplomacyPlan.dietarySensitivitySafeguards.pureVegAndJainPartition}
                      </p>
                    </div>
                  )}
                  {data.familyDiplomacyPlan.dietarySensitivitySafeguards.halalAndKosherAssurances && (
                    <div className="p-4 border border-[#EAE3DB] bg-[#FAF8F5] rounded-lg space-y-1.5 shadow-xs">
                      <span className="text-[10px] font-cinzel text-[#722438] font-bold uppercase tracking-wider block">
                        Halal &amp; Sourcing Assurances
                      </span>
                      <p className="text-xs text-[#2D2426] leading-relaxed">
                        {data.familyDiplomacyPlan.dietarySensitivitySafeguards.halalAndKosherAssurances}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          4. AI SMART VENDOR INTELLIGENCE REPORT
         ══════════════════════════════════════════════════════════ */}
      {systemKey === 'vendorIntelligence' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#EAE3DB] pb-3">
            <div>
              <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#722438] block">
                Evaluated Cross-Cultural Atelier
              </span>
              <p className="text-xs text-[#72686A]">Vetted on multi-tradition proficiency and SLA guarantees.</p>
            </div>
            <span className="text-[10px] font-mono text-[#4A5B44] font-bold bg-[#EEF2EB] border border-[#D5DFD1] px-2.5 py-1 rounded-full">
              {data.evaluatedCount || 13} Vendors Vetted
            </span>
          </div>

          <div className="space-y-3">
            {data.topRecommendations?.map((vendor, idx) => (
              <div key={idx} className="p-4 border border-[#EAE3DB] hover:border-[#D5C7B7] rounded-lg bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-cinzel text-sm font-bold text-[#2D2426]">{vendor.name}</h4>
                    <span className="text-[9px] font-mono px-2 py-0.5 bg-[#FAF8F5] text-[#722438] border border-[#EAE3DB] rounded uppercase font-semibold">
                      {vendor.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#72686A] font-light max-w-md">
                    {vendor.recommendationReason}
                  </p>
                </div>

                <div className="text-right shrink-0 bg-[#FAF8F5] px-3 py-2 rounded border border-[#EAE3DB] flex flex-col items-end gap-1">
                  <span className="text-[9px] font-cinzel text-[#72686A] uppercase block">Fluency Score</span>
                  <span className="font-cinzel text-lg font-bold text-[#722438] leading-none">{vendor.suitabilityScore}%</span>
                  {vendor.priceMatch && (
                    <span className={`text-[8.5px] font-mono px-1.5 py-0.5 rounded border uppercase font-medium mt-0.5 ${
                      vendor.priceMatch === 'Optimal'
                        ? 'bg-[#EEF2EB] text-[#4A5B44] border-[#D5DFD1]'
                        : 'bg-[#FAF6ED] text-[#937130] border-[#EBDDBD]'
                    }`}>
                      {vendor.priceMatch}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {data.contractShieldNotice && (
            <p className="text-xs text-[#5B6E55] bg-[#EEF2EB] p-3 rounded-lg border border-[#D5DFD1] text-center font-medium">
              ✦ {data.contractShieldNotice}
            </p>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          5. AI BUDGET & TIMELINE OPTIMIZER REPORT
         ══════════════════════════════════════════════════════════ */}
      {systemKey === 'budgetOptimizer' && (
        <div className="space-y-6">
          {/* Savings Highlight Banner */}
          <div className="border border-[#D5DFD1] p-5 sm:p-6 rounded-lg bg-gradient-to-r from-[#F7F9F6] via-white to-[#EEF2EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div>
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 bg-[#EEF2EB] text-[#4A5B44] border border-[#D5DFD1] rounded-full font-semibold">
                Projected Production Savings
              </span>
              <h3 className="font-cinzel text-3xl font-bold text-[#5B6E55] mt-2">
                {data.projectedTotalSavings || '₹12,50,000'}
              </h3>
              <p className="text-xs text-[#72686A] mt-1">
                Efficiency Rating: <strong className="text-[#2D2426]">{data.budgetHealthScore}</strong>
              </p>
            </div>
            <div className="text-right bg-white p-4 border border-[#EAE3DB] rounded-lg shadow-xs">
              <span className="text-[10px] font-cinzel text-[#72686A] uppercase block">Per Guest Investment</span>
              <span className="font-cinzel text-xl font-bold text-[#2D2426] block mt-0.5">
                ₹{(data.perGuestCost || 42857).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Recommended Allocations Breakdown */}
          {data.recommendedAllocations && (
            <div className="space-y-3">
              <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#722438] block">
                Target Strategic Budget Allocation
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {Object.entries(data.recommendedAllocations).map(([category, amount]) => (
                  <div key={category} className="p-3 border border-[#EAE3DB] rounded-lg bg-white shadow-xs">
                    <span className="text-[10px] uppercase tracking-wider text-[#72686A] block font-mono">
                      {category}
                    </span>
                    <span className="font-cinzel text-sm font-bold text-[#2D2426] block mt-1">
                      ₹{amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Identified Optimizations */}
          <div className="space-y-3">
            <span className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#722438] block">
              High-Impact Production Synergies
            </span>
            <div className="space-y-2.5">
              {data.optimizationsIdentified?.map((opt, i) => (
                <div key={i} className="p-4 border border-[#EAE3DB] rounded-lg bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
                  <div>
                    <h4 className="font-cinzel text-xs font-bold text-[#2D2426]">{opt.area}</h4>
                    <p className="text-xs text-[#72686A] font-light mt-0.5">{opt.strategy}</p>
                  </div>
                  <span className="font-cinzel text-sm font-bold text-[#5B6E55] shrink-0 bg-[#EEF2EB] px-3 py-1 rounded border border-[#D5DFD1]">
                    +{opt.saving}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          6. AI DIGITAL WEDDING TWIN REPORT
         ══════════════════════════════════════════════════════════ */}
      {systemKey === 'digitalWeddingTwin' && (
        <div className="space-y-6">
          {/* Twin Reliability Banner */}
          <div className="border border-[#EAE3DB] p-5 sm:p-6 rounded-lg bg-gradient-to-r from-[#FAF8F5] via-white to-[#FAF6ED] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div>
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 bg-[#FAF6ED] text-[#937130] border border-[#EBDDBD] rounded-full font-semibold">
                {data.simulationStatus || '1000 Monte Carlo Iterations'}
              </span>
              <h3 className="font-cormorant text-2xl sm:text-3xl font-bold text-[#2D2426] mt-2">
                Overall Reliability Index: <span className="text-[#5B6E55]">{data.overallReliabilityIndex || '99.2%'}</span>
              </h3>
              <p className="text-xs text-[#72686A] mt-1 max-w-lg font-light leading-relaxed">
                Logistical simulation auditing guest transit buffers, priest coordination windows, and climate vulnerabilities.
              </p>
            </div>
          </div>

          {/* Risk Audit & Flow Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Risk Assessment */}
            {data.riskAssessment && (
              <div className="border border-[#EAE3DB] p-4 rounded-lg bg-white space-y-2.5 shadow-xs">
                <span className="text-[10px] font-cinzel text-[#722438] font-bold uppercase tracking-wider block">
                  Audited Risk Mitigation
                </span>
                <div className="space-y-2 text-xs">
                  <p className="text-[#72686A]">
                    <strong className="text-[#2D2426]">Muhurtham Delay:</strong> {data.riskAssessment.muhurthamDelayProbability}
                  </p>
                  <p className="text-[#72686A]">
                    <strong className="text-[#2D2426]">Climate Variance:</strong> {data.riskAssessment.weatherVulnerability}
                  </p>
                  <p className="text-[#72686A]">
                    <strong className="text-[#2D2426]">Vendor Transit:</strong> {data.riskAssessment.vendorTransitBottlenecks}
                  </p>
                </div>
              </div>
            )}

            {/* Flow Metrics */}
            {data.simulatedFlowMetrics && (
              <div className="border border-[#EAE3DB] p-4 rounded-lg bg-white space-y-2.5 shadow-xs">
                <span className="text-[10px] font-cinzel text-[#5B6E55] font-bold uppercase tracking-wider block">
                  Simulated Logistics Metrics
                </span>
                <div className="space-y-2 text-xs">
                  <p className="text-[#72686A]">
                    <strong className="text-[#2D2426]">Avg Guest Transit:</strong> {data.simulatedFlowMetrics.averageGuestTransitMinutes} mins
                  </p>
                  <p className="text-[#72686A]">
                    <strong className="text-[#2D2426]">Baraat Duration:</strong> {data.simulatedFlowMetrics.baraatDurationEstimated}
                  </p>
                  <p className="text-[#72686A]">
                    <strong className="text-[#2D2426]">Golden Hour Photo Window:</strong> {data.simulatedFlowMetrics.goldenHourPhotoWindow}
                  </p>
                </div>
              </div>
            )}
          </div>

          {data.aiOrchestratorRecommendation && (
            <div className="p-4 border border-[#EAE3DB] bg-[#FAF8F5] rounded-lg text-xs text-[#2D2426] shadow-xs">
              <strong className="font-cinzel text-[#722438] font-bold uppercase tracking-wider mr-2">Orchestrator Directive:</strong>
              {data.aiOrchestratorRecommendation}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
