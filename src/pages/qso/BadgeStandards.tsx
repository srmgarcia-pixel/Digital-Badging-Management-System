import React from 'react';
import { 
  FileCode, 
  FileText, 
  CheckCircle2, 
  ShieldCheck, 
  Info,
  ExternalLink,
  Code2,
  BookOpen,
  Hash,
  ShieldAlert
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function BadgeStandards() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Standards & Conventions</h1>
        <p className="text-slate-500">Unified governance for badge metadata and naming policies.</p>
      </div>

      <Tabs defaultValue="metadata" className="space-y-6">
        <TabsList className="bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="metadata" className="rounded-lg px-6">
            <FileCode className="h-4 w-4 mr-2" />
            Metadata Standards
          </TabsTrigger>
          <TabsTrigger value="conventions" className="rounded-lg px-6">
            <FileText className="h-4 w-4 mr-2" />
            Naming Conventions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="metadata">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code2 className="h-5 w-5 text-blue-600" />
                    Open Badges 2.0 Compliance
                  </CardTitle>
                  <CardDescription>
                    All badges issued through the Unified Portal follow the IMS Global Open Badges Standard.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900">Core Data Structure</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      {[
                        { label: 'Assertion', desc: 'The instance of a badge issued to a specific learner.' },
                        { label: 'BadgeClass', desc: 'The definition of the achievement, shared by many assertions.' },
                        { label: 'Issuer', desc: 'The organizational profile of the entity awarding the badge.' },
                        { label: 'Criteria', desc: 'Detailed description of requirements needed to earn the badge.' }
                      ].map(item => (
                        <div key={item.label} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                          <p className="text-xs font-bold text-slate-900 block mb-1">{item.label}</p>
                          <p className="text-[11px] text-slate-600 line-clamp-2">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900">TESDA Extended Attributes</h4>
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50/50">
                          <tr>
                            <th className="px-4 py-3 text-left font-bold text-slate-700">Property</th>
                            <th className="px-4 py-3 text-left font-bold text-slate-700">Type</th>
                            <th className="px-4 py-3 text-left font-bold text-slate-700">Example</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="px-4 py-3 font-mono text-[11px]">tesda:qualificationCode</td>
                            <td className="px-4 py-3">String</td>
                            <td className="px-4 py-3 italic text-slate-500">"ICT22312"</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 font-mono text-[11px]">tesda:credentialLevel</td>
                            <td className="px-4 py-3">Enum</td>
                            <td className="px-4 py-3 italic text-slate-500">"National Certificate III"</td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 font-mono text-[11px]">tesda:expiryDate</td>
                            <td className="px-4 py-3">ISO8601</td>
                            <td className="px-4 py-3 italic text-slate-500">"2029-05-04"</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm border-l-4 border-l-emerald-500">
                <CardHeader>
                  <CardTitle className="text-lg">Evidence Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 mb-4">
                    Every badge MUST include a verifiable evidence link. For TESDA badges, this relates to the 
                    Assessment Result Summary or Training Completion Certificate.
                  </p>
                  <div className="flex gap-4">
                    <div className="flex-1 p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                      <ShieldCheck className="h-5 w-5 text-emerald-600 mb-2" />
                      <p className="text-xs font-bold text-emerald-900 mb-1">Verifiable Evidence</p>
                      <p className="text-[11px] text-emerald-700 italic">URL to encrypted assessment record</p>
                    </div>
                    <div className="flex-1 p-4 bg-blue-50 rounded-lg border border-blue-100">
                      <ExternalLink className="h-5 w-5 text-blue-600 mb-2" />
                      <p className="text-xs font-bold text-blue-900 mb-1">Public Verification</p>
                      <p className="text-[11px] text-blue-700 italic">Blockchain-anchored proof URI</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-slate-200">
                <CardHeader>
                  <CardTitle className="text-base">Metadata Checklist</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    'Unique image identifier (PNG/SVG)',
                    'Qualification Alignment code',
                    'Competency Unit Mapping',
                    'Standard Expiry logic (5 years)',
                    'Issuer verification key'
                  ].map(task => (
                    <div key={task} className="flex items-center gap-3">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      <span className="text-xs text-slate-600 font-medium">{task}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="bg-slate-900 rounded-2xl p-6 text-white overflow-hidden relative group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <FileCode className="h-20 w-20" />
                </div>
                <BookOpen className="h-6 w-6 text-blue-400 mb-4" />
                <h4 className="font-bold mb-2">Technical Docs</h4>
                <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
                  Refer to the internal API documentation for detailed field mapping and automated ingestion procedures.
                </p>
                <Badge className="bg-blue-600 hover:bg-blue-700 border-none">API V2.4</Badge>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="conventions">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <div className="h-2 bg-rose-600" />
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Hash className="h-5 w-5 text-rose-600" />
                    Unified Naming Policy
                  </CardTitle>
                  <CardDescription>
                    Enforcing consistency across all TVET institutions and assessment centers.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">NC Naming Format</h4>
                      <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
                        <code className="text-xs font-mono text-rose-600">[Qual Name] NC [Level]</code>
                        <div className="flex items-center gap-2 mt-2">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          <span className="text-[11px] text-slate-500 italic">"Animation NC III"</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">CoC Naming Format</h4>
                      <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
                        <code className="text-xs font-mono text-purple-600">CoC: [Competency Name]</code>
                        <div className="flex items-center gap-2 mt-2">
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                          <span className="text-[11px] text-slate-500 italic">"CoC: Develop 2D Animation"</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900">Mandatory Suffixes for Industry Badges</h4>
                    <div className="space-y-3">
                      {[
                        { type: 'Micro-Credential', suffix: '(MC)', example: 'Cloud Computing Essentials (MC)' },
                        { type: 'Industry Recognized', suffix: '(IR)', example: 'AWS Professional Solutions (IR)' },
                        { type: 'Embedded TVET', suffix: '(ET)', example: 'Digital Literacy for TVET (ET)' }
                      ].map(item => (
                        <div key={item.type} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-white shadow-sm">
                          <div>
                            <p className="text-xs font-bold text-slate-900">{item.type}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{item.suffix}</p>
                          </div>
                          <p className="text-xs text-slate-600 font-medium">{item.example}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex gap-4">
                    <ShieldAlert className="h-6 w-6 text-rose-600 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-rose-900 mb-1">Restricted Keywords</p>
                      <p className="text-xs text-rose-700 leading-relaxed">
                        Do not use words like "Certificate," "Diploma," or "Degree" within the badge name to avoid legal confusion with formal education titles. Use "Badge" or "Credential" instead.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-slate-200">
                <CardHeader>
                  <CardTitle className="text-base text-rose-600">Forbidden Formats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    'ALL CAPS (except acronyms)',
                    'Special characters (!, @, #, $)',
                    'Year suffixes (e.g., 2024 Edition)',
                    'Internal codes in public name',
                    'School-specific branding prefix'
                  ].map(rule => (
                    <div key={rule} className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                      <span className="text-xs text-slate-600 font-medium">{rule}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Info className="h-5 w-5 text-slate-400" />
                  <h4 className="font-bold text-slate-900 text-sm">Policy Oversight</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  The Quality Standards Office (QSO) performs weekly automated audits on existing templates to ensure compliance with these conventions.
                </p>
                <button className="text-[10px] font-bold text-rose-600 hover:underline">
                  REPORT NON-COMPLIANCE →
                </button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
