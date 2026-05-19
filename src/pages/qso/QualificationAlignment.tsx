import React, { useEffect, useState } from 'react';
import { 
  Layers, 
  Search, 
  ChevronRight, 
  ChevronDown, 
  Award, 
  CheckCircle2, 
  AlertCircle,
  Settings2,
  Trash2,
  Plus,
  Edit2
} from 'lucide-react';
import { 
  collection, 
  onSnapshot, 
  updateDoc, 
  doc, 
  addDoc,
  writeBatch,
  serverTimestamp 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, auth } from '@/src/lib/firebase';
import { useFirebase } from '@/src/lib/FirebaseProvider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { BadgeTemplate } from '@/src/types';

interface GroupedQualification {
  name: string;
  code?: string;
  badges: BadgeTemplate[];
}

export default function QualificationAlignment() {
  const { isAuthReady } = useFirebase();
  const [templates, setTemplates] = useState<BadgeTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedQuals, setExpandedQuals] = useState<Set<string>>(new Set());
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isEditBadgeModalOpen, setIsEditBadgeModalOpen] = useState(false);
  const [isAddBadgeModalOpen, setIsAddBadgeModalOpen] = useState(false);
  const [qualToRename, setQualToRename] = useState<string | null>(null);
  const [qualForNewBadge, setQualForNewBadge] = useState<string | null>(null);
  const [badgeToEdit, setBadgeToEdit] = useState<BadgeTemplate | null>(null);
  const [newQualName, setNewQualName] = useState('');
  const [editFormData, setEditFormData] = useState({
    badgeName: '',
    qualificationCode: '',
    qualificationName: ''
  });
  const [addBadgeFormData, setAddBadgeFormData] = useState({
    badgeName: '',
    qualificationCode: '',
    badgeType: 'Expert' as any
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthReady) return;

    const unsub = onSnapshot(collection(db, 'badgeTemplates'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as BadgeTemplate[];
      setTemplates(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'badgeTemplates');
    });

    return () => unsub();
  }, [isAuthReady]);

  const toggleExpand = (qualName: string) => {
    const newExpanded = new Set(expandedQuals);
    if (newExpanded.has(qualName)) {
      newExpanded.delete(qualName);
    } else {
      newExpanded.add(qualName);
    }
    setExpandedQuals(newExpanded);
  };

  const updateBadgeType = async (badgeId: string, newType: string) => {
    try {
      let level = '';
      if (newType === 'Master') level = 'National Certificate';
      else if (newType === 'Skilled') level = 'Certificate of Competency';
      else if (newType === 'Expert') level = 'Unit of Competency';
      else level = 'Proficient';

      await updateDoc(doc(db, 'badgeTemplates', badgeId), {
        badgeType: newType,
        credentialLevel: level,
        updatedAt: serverTimestamp()
      });

      await addDoc(collection(db, 'auditLogs'), {
        action: `Restructured Badge Type`,
        userId: auth.currentUser?.uid,
        userName: `QSO Admin (${auth.currentUser?.email})`,
        timestamp: serverTimestamp(),
        details: `Badge ID: ${badgeId} set to ${newType}`
      });
    } catch (error) {
       handleFirestoreError(error, OperationType.UPDATE, 'badgeTemplates');
    }
  };

  const handleRenameQualification = async () => {
    if (!qualToRename || !newQualName.trim()) return;
    
    setIsSubmitting(true);
    try {
      const batch = writeBatch(db);
      const badgesInQual = templates.filter(t => t.qualificationName === qualToRename);
      
      badgesInQual.forEach(badge => {
        const ref = doc(db, 'badgeTemplates', badge.id!);
        batch.update(ref, { 
          qualificationName: newQualName.trim(),
          updatedAt: serverTimestamp()
        });
      });

      await batch.commit();

      await addDoc(collection(db, 'auditLogs'), {
        action: `Renamed Qualification Group`,
        userId: auth.currentUser?.uid,
        userName: `QSO Admin (${auth.currentUser?.email})`,
        timestamp: serverTimestamp(),
        details: `From "${qualToRename}" to "${newQualName}"`
      });

      setIsRenameModalOpen(false);
      setQualToRename(null);
      setNewQualName('');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'badgeTemplates');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateBadgeForQual = async () => {
    if (!qualForNewBadge || !addBadgeFormData.badgeName.trim()) return;
    
    setIsSubmitting(true);
    try {
      let level: any = 'Unit of Competency';
      let issuers: any[] = ['TrainingCenter'];
      
      if (addBadgeFormData.badgeType === 'Skilled') {
        level = 'Certificate of Competency';
        issuers = ['AssessmentCenter', 'CertificationOffice'];
      } else if (addBadgeFormData.badgeType === 'Master') {
        level = 'National Certificate';
        issuers = ['AssessmentCenter', 'CertificationOffice'];
      }

      await addDoc(collection(db, 'badgeTemplates'), {
        badgeName: addBadgeFormData.badgeName.trim(),
        qualificationName: qualForNewBadge,
        qualificationCode: addBadgeFormData.qualificationCode.trim(),
        badgeType: addBadgeFormData.badgeType,
        credentialLevel: level,
        relatedCompetency: addBadgeFormData.qualificationCode.trim(),
        description: `Achievement of ${addBadgeFormData.badgeName} in ${qualForNewBadge}.`,
        criteria: 'Successful completion of mandatory assessment requirements.',
        validityMonths: 36,
        alignment: 'TESDA Training Regulations',
        tags: [qualForNewBadge.split(' ')[0], addBadgeFormData.badgeType],
        issuableBy: issuers,
        requiresApproval: true,
        displayOrder: 1,
        hierarchyVisible: true,
        status: 'Approved',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      await addDoc(collection(db, 'auditLogs'), {
        action: `Created New Badge in Qualification`,
        userId: auth.currentUser?.uid,
        userName: `QSO Admin (${auth.currentUser?.email})`,
        timestamp: serverTimestamp(),
        details: `Added ${addBadgeFormData.badgeName} to ${qualForNewBadge}.`
      });

      setIsAddBadgeModalOpen(false);
      setAddBadgeFormData({
        badgeName: '',
        qualificationCode: '',
        badgeType: 'Expert'
      });
      setQualForNewBadge(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'badgeTemplates');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateBadgeDetails = async () => {
    if (!badgeToEdit) return;
    
    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, 'badgeTemplates', badgeToEdit.id!), {
        badgeName: editFormData.badgeName.trim(),
        qualificationCode: editFormData.qualificationCode.trim(),
        qualificationName: editFormData.qualificationName.trim(),
        updatedAt: serverTimestamp()
      });

      await addDoc(collection(db, 'auditLogs'), {
        action: `Updated Badge Details`,
        userId: auth.currentUser?.uid,
        userName: `QSO Admin (${auth.currentUser?.email})`,
        timestamp: serverTimestamp(),
        details: `Updated ${badgeToEdit.badgeName} details.`
      });

      setIsEditBadgeModalOpen(false);
      setBadgeToEdit(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'badgeTemplates');
    } finally {
      setIsSubmitting(false);
    }
  };

  const groupedQuals = templates.reduce((acc: GroupedQualification[], template) => {
    const qualName = template.qualificationName || 'Unassigned';
    const existing = acc.find(q => q.name === qualName);
    if (existing) {
      existing.badges.push(template);
    } else {
      acc.push({ 
        name: qualName, 
        code: template.qualificationCode,
        badges: [template] 
      });
    }
    return acc;
  }, []);

  const filteredQuals = groupedQuals.filter(q => 
    q.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.badges.some(b => b.badgeName?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Qualification Alignment</h1>
        <p className="text-slate-500 italic text-sm">
          Restructure badges across qualifications. 
          Master Badge = National Certificate (NC), Skilled Badge = COC/Cluster, Expert Badge = Unit of Competency (UC).
        </p>
      </div>

      <div className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search qualifications or badges..." 
            className="pl-10 border-none bg-slate-50 focus-visible:ring-1 focus-visible:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-100 px-3 py-1">
          {groupedQuals.length} Total Qualifications
        </Badge>
      </div>

      <div className="space-y-4">
        {filteredQuals.length > 0 ? (
          filteredQuals.map((qual) => (
            <Card key={qual.name} className="border-slate-200 shadow-sm overflow-hidden">
              <div 
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => toggleExpand(qual.name)}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${expandedQuals.has(qual.name) ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                       {qual.name}
                       {qual.code && <span className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">{qual.code}</span>}
                    </h3>
                    <p className="text-xs text-slate-500">{qual.badges.length} Linked Badges</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="hidden md:flex gap-2">
                    {['Master', 'Skilled', 'Expert'].map(type => {
                      const count = qual.badges.filter(b => b.badgeType === type).length;
                      if (count === 0) return null;
                      return (
                        <Badge key={type} variant="secondary" className="text-[10px] bg-slate-100">
                          {count} {type}
                        </Badge>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        setQualToRename(qual.name);
                        setNewQualName(qual.name);
                        setIsRenameModalOpen(true);
                      }}
                    >
                      <Settings2 className="h-4 w-4" />
                    </Button>
                    {expandedQuals.has(qual.name) ? <ChevronDown className="h-5 w-5 text-slate-400" /> : <ChevronRight className="h-5 w-5 text-slate-400" />}
                  </div>
                </div>
              </div>

              {expandedQuals.has(qual.name) && (
                <CardContent className="border-t border-slate-100 bg-slate-50/30 p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50/50 text-slate-500 text-[10px] uppercase tracking-wider font-semibold">
                        <tr>
                          <th className="px-6 py-3 text-left">Badge Name / Unit</th>
                          <th className="px-6 py-3 text-left">Current Type</th>
                          <th className="px-6 py-3 text-left">Structure Mapping</th>
                          <th className="px-6 py-3 text-left">Issuers</th>
                          <th className="px-6 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {qual.badges.map((badge) => (
                          <tr key={badge.id} className="hover:bg-white transition-colors bg-white/50">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <Award className={`h-4 w-4 ${
                                  badge.badgeType === 'Master' ? 'text-amber-500' :
                                  badge.badgeType === 'Skilled' ? 'text-purple-500' :
                                  'text-blue-500'
                                }`} />
                                <div className="flex items-center gap-2 group">
                                  <div>
                                    <p className="font-semibold text-slate-900">{badge.badgeName}</p>
                                    <p className="text-[10px] text-slate-400 font-mono">{badge.qualificationCode || 'No Code'}</p>
                                  </div>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => {
                                      setBadgeToEdit(badge);
                                      setEditFormData({
                                        badgeName: badge.badgeName || '',
                                        qualificationCode: badge.qualificationCode || '',
                                        qualificationName: badge.qualificationName || ''
                                      });
                                      setIsEditBadgeModalOpen(true);
                                    }}
                                  >
                                    <Edit2 className="h-3 w-3 text-slate-400" />
                                  </Button>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <Badge className={
                                badge.badgeType === 'Master' ? 'bg-amber-100 text-amber-700' :
                                badge.badgeType === 'Skilled' ? 'bg-purple-100 text-purple-700' :
                                badge.badgeType === 'Expert' ? 'bg-blue-100 text-blue-700' :
                                'bg-slate-100 text-slate-600'
                              }>
                                {badge.badgeType}
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              <Select 
                                value={badge.badgeType} 
                                onValueChange={(val) => updateBadgeType(badge.id!, val)}
                              >
                                <SelectTrigger className="h-8 w-[200px] text-xs focus:ring-1 focus:ring-blue-500">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Master">Master Badge (NC)</SelectItem>
                                  <SelectItem value="Skilled">Skilled Badge (COC / Cluster)</SelectItem>
                                  <SelectItem value="Expert">Expert Badge (Unit of Comp)</SelectItem>
                                  <SelectItem value="Proficient">Proficient Badge (Training)</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-1">
                                {badge.issuableBy.map(role => (
                                  <span key={role} className="text-[9px] bg-slate-200 px-1 rounded text-slate-600">
                                    {role}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-3 border-t border-slate-100 flex justify-end">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-[10px] text-blue-600 hover:text-blue-700"
                      onClick={() => {
                        setQualForNewBadge(qual.name);
                        setIsAddBadgeModalOpen(true);
                      }}
                    >
                      <Plus className="h-3 w-3 mr-1" /> Add Badge to this Qualification
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          ))
        ) : (
          <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <Layers className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No qualifications found.</p>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria.</p>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6 pb-20">
        <Card className="border-slate-200 bg-blue-50/20">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-blue-600" />
              Structural Consistency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-600 leading-relaxed">
              Ensure all qualifications have a defined <strong>Master Badge (NC)</strong> and appropriate 
              <strong> Skilled Badges (COCs)</strong>. This hierarchy determines the learner progression path.
            </p>
          </CardContent>
        </Card>
        <Card className="border-slate-200 bg-amber-50/20">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              Restructuring Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-600 leading-relaxed">
              Changing a badge type affects its <strong>credential level</strong> and <strong>issuing rights</strong>. 
              Always verify that Assessment Centers are enabled for Skilled/Master badges.
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Rename Dialog */}
      <Dialog open={isRenameModalOpen} onOpenChange={setIsRenameModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename Qualification Group</DialogTitle>
            <DialogDescription>
              This will update the Qualification Name for all {templates.filter(t => t.qualificationName === qualToRename).length} badges in this group.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">New Qualification Name</Label>
              <Input 
                id="name" 
                value={newQualName} 
                onChange={(e) => setNewQualName(e.target.value)}
                placeholder="Enter new name..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRenameModalOpen(false)}>Cancel</Button>
            <Button 
              className="bg-blue-600 hover:bg-blue-700" 
              onClick={handleRenameQualification}
              disabled={isSubmitting || !newQualName.trim() || newQualName === qualToRename}
            >
              {isSubmitting ? 'Updating...' : 'Update Qualification'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Edit Badge Dialog */}
      <Dialog open={isEditBadgeModalOpen} onOpenChange={setIsEditBadgeModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Badge Alignment</DialogTitle>
            <DialogDescription>
              Update the name, code, or qualification group for this badge.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="badgeName">Badge Name (UC/CoC/NC)</Label>
              <Input 
                id="badgeName" 
                value={editFormData.badgeName} 
                onChange={(e) => setEditFormData({...editFormData, badgeName: e.target.value})}
                placeholder="Enter name..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="qualCode">Qualification Code</Label>
              <Input 
                id="qualCode" 
                value={editFormData.qualificationCode} 
                onChange={(e) => setEditFormData({...editFormData, qualificationCode: e.target.value})}
                placeholder="Enter code..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="qualName">Qualification Group</Label>
              <Input 
                id="qualName" 
                value={editFormData.qualificationName} 
                onChange={(e) => setEditFormData({...editFormData, qualificationName: e.target.value})}
                placeholder="Enter qualification name..."
              />
              <p className="text-[10px] text-slate-500 italic">Moving this will change which group the badge appears in.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditBadgeModalOpen(false)}>Cancel</Button>
            <Button 
              className="bg-blue-600 hover:bg-blue-700" 
              onClick={handleUpdateBadgeDetails}
              disabled={isSubmitting || !editFormData.badgeName.trim()}
            >
              {isSubmitting ? 'Updating...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Add Badge Dialog */}
      <Dialog open={isAddBadgeModalOpen} onOpenChange={setIsAddBadgeModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Badge to {qualForNewBadge}</DialogTitle>
            <DialogDescription>
              Create a new Unit of Competency or COC for this qualification.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="newBadgeName">Badge Name (e.g. Produce Key Poses)</Label>
              <Input 
                id="newBadgeName" 
                value={addBadgeFormData.badgeName} 
                onChange={(e) => setAddBadgeFormData({...addBadgeFormData, badgeName: e.target.value})}
                placeholder="Enter UC or COC name..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="newQualCode">Competency/Unit Code</Label>
              <Input 
                id="newQualCode" 
                value={addBadgeFormData.qualificationCode} 
                onChange={(e) => setAddBadgeFormData({...addBadgeFormData, qualificationCode: e.target.value})}
                placeholder="e.g. ICT216305"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="newBadgeType">Badge Type</Label>
              <Select 
                value={addBadgeFormData.badgeType} 
                onValueChange={(val: any) => setAddBadgeFormData({...addBadgeFormData, badgeType: val})}
              >
                <SelectTrigger id="newBadgeType">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Expert">Expert Badge (Unit of Competency)</SelectItem>
                  <SelectItem value="Skilled">Skilled Badge (COC / Cluster)</SelectItem>
                  <SelectItem value="Master">Master Badge (NC)</SelectItem>
                  <SelectItem value="Proficient">Proficient Badge (Training)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddBadgeModalOpen(false)}>Cancel</Button>
            <Button 
              className="bg-blue-600 hover:bg-blue-700" 
              onClick={handleCreateBadgeForQual}
              disabled={isSubmitting || !addBadgeFormData.badgeName.trim()}
            >
              {isSubmitting ? 'Creating...' : 'Create Badge'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
