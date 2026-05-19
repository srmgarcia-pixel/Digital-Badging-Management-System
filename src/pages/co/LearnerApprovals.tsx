import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  CheckCircle2, 
  Award,
  ExternalLink,
  ClipboardList,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  getDocs,
  doc,
  updateDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useFirebase } from '@/src/lib/FirebaseProvider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { AssessmentRecord, BadgeTemplate } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';

export default function LearnerApprovals() {
  const { isAuthReady, userProfile } = useFirebase();
  const [records, setRecords] = useState<AssessmentRecord[]>([]);
  const [templates, setTemplates] = useState<BadgeTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<AssessmentRecord | null>(null);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [issuing, setIssuing] = useState(false);

  useEffect(() => {
    if (!isAuthReady) return;

    // Fetch Passed Assessment Records
    const qRecords = query(
      collection(db, 'assessmentRecords'),
      where('result', 'in', ['Passed / Competent', 'Competent', 'Passed'])
    );

    const unsubRecords = onSnapshot(qRecords, (snap) => {
      const docs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as AssessmentRecord));
      // In a real scenario, we might want to filter out those already issued
      setRecords(docs.filter(d => !d.remarks?.includes('Badge Issued')));
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'assessmentRecords');
    });

    // Fetch Templates to match qualifications
    const unsubTemplates = onSnapshot(collection(db, 'badgeTemplates'), (snap) => {
      setTemplates(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as BadgeTemplate)));
    });

    return () => {
      unsubRecords();
      unsubTemplates();
    };
  }, [isAuthReady]);

  const filteredRecords = records.filter(r => 
    r.learnerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.qualification.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.assessorName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleApprove = async () => {
    if (!selectedRecord) return;
    setIssuing(true);
    try {
      // Find matching template
      const template = templates.find(t => 
        t.qualificationName === selectedRecord.qualification || 
        t.badgeName === selectedRecord.qualification
      );

      // Generate unique badge code
      const uniqueCode = `TESDA-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`;

      const issuanceData = {
        learnerId: selectedRecord.learnerId,
        learnerName: selectedRecord.learnerName,
        learnerEmail: '', // Usually we'd fetch this from the learner record
        badgeId: template?.id || 'manual-entry',
        badgeName: selectedRecord.qualification,
        badgeType: template?.badgeType || 'Skilled',
        qualification: selectedRecord.qualification,
        uniqueBadgeCode: uniqueCode,
        assessmentRecordId: selectedRecord.id,
        issuerId: 'CO',
        issuerName: 'Certification Office',
        issuerType: 'CertificationOffice',
        submittedBy: 'CO Admin',
        submittedAt: serverTimestamp(),
        approvedBy: userProfile?.name || 'CO Admin',
        approvedAt: serverTimestamp(),
        status: 'Approved',
        badgeCode: uniqueCode, // Explicitly for the requirement
        issuedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'issuedBadges'), issuanceData);
      
      // Update the assessment record to mark as issued
      const recordRef = doc(db, 'assessmentRecords', selectedRecord.id);
      await updateDoc(recordRef, {
        remarks: (selectedRecord.remarks || '') + ` | Badge Issued: ${uniqueCode}`
      });

      setIsApproveModalOpen(false);
      setSelectedRecord(null);
      alert(`Badge successfully issued to ${selectedRecord.learnerName}!\nCode: ${uniqueCode}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'issuedBadges');
    } finally {
      setIssuing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Learner Approvals</h1>
          <p className="text-slate-500">Review successful assessments and issue unique badge codes.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search learner or qualification..." 
              className="pl-10 w-80 h-10 border-slate-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2 border-slate-200">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>
      </div>

      <Card className="border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow>
              <TableHead>Learner Name</TableHead>
              <TableHead>Qualification</TableHead>
              <TableHead>Assessment Date</TableHead>
              <TableHead>Pathway</TableHead>
              <TableHead>Assessor</TableHead>
              <TableHead>Result</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record) => (
                  <motion.tr 
                    key={record.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="group hover:bg-slate-50/50 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs uppercase">
                          {record.learnerName.charAt(0)}
                        </div>
                        <span className="font-semibold text-slate-900">{record.learnerName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-slate-600 font-medium">{record.qualification}</span>
                    </TableCell>
                    <TableCell className="text-slate-500 text-sm">
                      {record.assessmentDate}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-tight">
                        {record.pathway?.includes('RPL') ? 'RPL' : 'Standard'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-500 text-sm">
                      {record.assessorName}
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-emerald-500 text-white border-none text-[10px]">
                        Passed
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        className="bg-blue-600 hover:bg-blue-700 h-8 gap-2"
                        onClick={() => {
                          setSelectedRecord(record);
                          setIsApproveModalOpen(true);
                        }}
                      >
                        <Zap className="h-3 w-3 fill-white" />
                        Issue Badge
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-40 text-center text-slate-500">
                    <div className="flex flex-col items-center">
                      <ClipboardList className="h-10 w-10 text-slate-200 mb-2" />
                      <p>No successful assessments found.</p>
                      <p className="text-xs">Learners must be marked as "Passed" by the Assessment Center.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </AnimatePresence>
          </TableBody>
        </Table>
      </Card>

      {/* Info Card */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-blue-50/50 border-blue-100 shadow-none">
          <CardContent className="p-4 flex gap-4">
            <div className="p-2 h-fit rounded-lg bg-blue-100 text-blue-600">
              <Info className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-blue-900 leading-tight">Automated Verification</p>
              <p className="text-xs text-blue-700 mt-1">Badge codes are unique and tamper-proof identifiers for qualified learners.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isApproveModalOpen} onOpenChange={setIsApproveModalOpen}>
        {selectedRecord && (
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                Approve & Issue Badge
              </DialogTitle>
              <DialogDescription>
                You are about to generate a unique digital badge for this learner.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Learner:</span>
                  <span className="font-bold text-slate-900">{selectedRecord.learnerName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Program:</span>
                  <span className="font-bold text-slate-900">{selectedRecord.qualification}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Center:</span>
                  <span className="text-slate-900">{selectedRecord.organizationId}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-slate-500">Verification Pathway</Label>
                <div className="flex items-center gap-2 p-3 border rounded-lg bg-emerald-50 border-emerald-100 text-emerald-800 text-xs font-semibold">
                  <ShieldCheck className="h-4 w-4" />
                  CO Validation - Direct Issuance
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setIsApproveModalOpen(false)} disabled={issuing}>
                Cancel
              </Button>
              <Button 
                onClick={handleApprove} 
                disabled={issuing}
                className="bg-emerald-600 hover:bg-emerald-700 gap-2"
              >
                {issuing ? (
                  <>Processing...</>
                ) : (
                  <>
                    <Award className="h-4 w-4" />
                    Issue & Generate Code
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
