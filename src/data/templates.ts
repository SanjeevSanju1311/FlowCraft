import type { DiagramTemplate, FlowEdge, FlowNode, ShapeType } from '../types/diagram';
import { createFlowEdge, createFlowNode } from '../utils/helpers';
import { autoLayoutAndRoute } from '../utils/layout';

interface NodeSpec {
  id: string;
  shape: ShapeType;
  label: string;
}

interface EdgeSpec {
  source: string;
  target: string;
  label?: string;
  sourceHandle?: string;
}

function buildTemplate(
  id: string,
  title: string,
  description: string,
  category: DiagramTemplate['category'],
  nodeSpecs: NodeSpec[],
  edgeSpecs: EdgeSpec[],
  direction: 'TB' | 'LR' = 'TB'
): DiagramTemplate {
  const rawNodes: FlowNode[] = nodeSpecs.map((spec, idx) =>
    createFlowNode(spec.shape, { x: 0, y: idx * 120 }, spec.label, spec.id)
  );
  const rawEdges: FlowEdge[] = edgeSpecs.map((spec, idx) =>
    createFlowEdge({
      id: `${id}_e_${idx}`,
      source: spec.source,
      target: spec.target,
      label: spec.label,
      sourceHandle: spec.sourceHandle,
      strokeColor: '#111827',
    })
  );
  const { nodes, edges } = autoLayoutAndRoute(rawNodes, rawEdges, direction);
  return { id, title, description, category, nodes, edges };
}

export const DIAGRAM_TEMPLATES: DiagramTemplate[] = [
  buildTemplate(
    'tpl-login-auth',
    'Login Authentication Flowchart',
    'Standard credential verification with account lockout, MFA check, and session creation.',
    'Login and Authentication',
    [
      { id: 'n1', shape: 'start-end', label: 'Start Login' },
      { id: 'n2', shape: 'manual-input', label: 'Enter Email & Password' },
      { id: 'n3', shape: 'database', label: 'Lookup User Record' },
      { id: 'n4', shape: 'decision', label: 'Credentials Valid?' },
      { id: 'n5', shape: 'process', label: 'Increment Failed Attempts' },
      { id: 'n6', shape: 'decision', label: 'Attempts >= 5?' },
      { id: 'n7', shape: 'process', label: 'Lock Account 15m' },
      { id: 'n8', shape: 'decision', label: 'MFA Enabled?' },
      { id: 'n9', shape: 'subprocess', label: 'Verify OTP Token' },
      { id: 'n10', shape: 'process', label: 'Issue Session Cookie' },
      { id: 'n11', shape: 'start-end', label: 'Redirect to Dashboard' },
    ],
    [
      { source: 'n1', target: 'n2' },
      { source: 'n2', target: 'n3' },
      { source: 'n3', target: 'n4' },
      { source: 'n4', target: 'n8', label: 'Yes' },
      { source: 'n4', target: 'n5', label: 'No' },
      { source: 'n5', target: 'n6' },
      { source: 'n6', target: 'n7', label: 'Yes' },
      { source: 'n6', target: 'n2', label: 'No' },
      { source: 'n8', target: 'n9', label: 'Yes' },
      { source: 'n8', target: 'n10', label: 'No' },
      { source: 'n9', target: 'n10', label: 'Valid' },
      { source: 'n10', target: 'n11' },
    ]
  ),
  buildTemplate(
    'tpl-student-admission',
    'Student Admission Process',
    'End-to-end university intake workflow from application submission to enrollment confirmation.',
    'Education',
    [
      { id: 'a1', shape: 'start-end', label: 'Application Opens' },
      { id: 'a2', shape: 'manual-input', label: 'Submit Application Form' },
      { id: 'a3', shape: 'document', label: 'Upload Transcripts & ID' },
      { id: 'a4', shape: 'decision', label: 'Documents Complete?' },
      { id: 'a5', shape: 'process', label: 'Request Missing Files' },
      { id: 'a6', shape: 'subprocess', label: 'Admissions Committee Review' },
      { id: 'a7', shape: 'decision', label: 'Meets Criteria?' },
      { id: 'a8', shape: 'document', label: 'Send Offer Letter' },
      { id: 'a9', shape: 'document', label: 'Send Decision Notice' },
      { id: 'a10', shape: 'process', label: 'Confirm Seat & Pay Tuition' },
      { id: 'a11', shape: 'database', label: 'Register Student Record' },
      { id: 'a12', shape: 'start-end', label: 'Enrollment Complete' },
    ],
    [
      { source: 'a1', target: 'a2' },
      { source: 'a2', target: 'a3' },
      { source: 'a3', target: 'a4' },
      { source: 'a4', target: 'a6', label: 'Yes' },
      { source: 'a4', target: 'a5', label: 'No' },
      { source: 'a5', target: 'a3' },
      { source: 'a6', target: 'a7' },
      { source: 'a7', target: 'a8', label: 'Yes' },
      { source: 'a7', target: 'a9', label: 'No' },
      { source: 'a8', target: 'a10' },
      { source: 'a10', target: 'a11' },
      { source: 'a11', target: 'a12' },
    ]
  ),
  buildTemplate(
    'tpl-atm-transaction',
    'ATM Transaction Process',
    'Banking ATM cash withdrawal state flow covering PIN validation, balance check, and receipt printing.',
    'System Processes',
    [
      { id: 't1', shape: 'start-end', label: 'Insert Card' },
      { id: 't2', shape: 'manual-input', label: 'Enter 4-Digit PIN' },
      { id: 't3', shape: 'decision', label: 'PIN Correct?' },
      { id: 't4', shape: 'process', label: 'Display Error Message' },
      { id: 't5', shape: 'input-output', label: 'Enter Withdrawal Amount' },
      { id: 't6', shape: 'database', label: 'Check Account Balance' },
      { id: 't7', shape: 'decision', label: 'Sufficient Funds?' },
      { id: 't8', shape: 'process', label: 'Debit Account & Dispense Cash' },
      { id: 't9', shape: 'document', label: 'Print Receipt' },
      { id: 't10', shape: 'start-end', label: 'Eject Card & Finish' },
    ],
    [
      { source: 't1', target: 't2' },
      { source: 't2', target: 't3' },
      { source: 't3', target: 't5', label: 'Yes' },
      { source: 't3', target: 't4', label: 'No' },
      { source: 't4', target: 't10' },
      { source: 't5', target: 't6' },
      { source: 't6', target: 't7' },
      { source: 't7', target: 't8', label: 'Yes' },
      { source: 't7', target: 't4', label: 'No' },
      { source: 't8', target: 't9' },
      { source: 't9', target: 't10' },
    ]
  ),
  buildTemplate(
    'tpl-online-shopping',
    'Online Shopping Workflow',
    'E-commerce checkout funnel with inventory verification, payment authorization, and fulfillment dispatch.',
    'Business Processes',
    [
      { id: 's1', shape: 'start-end', label: 'Browse Catalog' },
      { id: 's2', shape: 'process', label: 'Add Items to Cart' },
      { id: 's3', shape: 'database', label: 'Verify Stock Availability' },
      { id: 's4', shape: 'decision', label: 'Items In Stock?' },
      { id: 's5', shape: 'process', label: 'Suggest Alternatives' },
      { id: 's6', shape: 'manual-input', label: 'Enter Shipping & Payment' },
      { id: 's7', shape: 'subprocess', label: 'Process Payment Gateway' },
      { id: 's8', shape: 'decision', label: 'Payment Approved?' },
      { id: 's9', shape: 'process', label: 'Create Fulfillment Order' },
      { id: 's10', shape: 'document', label: 'Email Invoice & Tracking' },
      { id: 's11', shape: 'start-end', label: 'Order Confirmed' },
    ],
    [
      { source: 's1', target: 's2' },
      { source: 's2', target: 's3' },
      { source: 's3', target: 's4' },
      { source: 's4', target: 's6', label: 'Yes' },
      { source: 's4', target: 's5', label: 'No' },
      { source: 's6', target: 's7' },
      { source: 's7', target: 's8' },
      { source: 's8', target: 's9', label: 'Yes' },
      { source: 's8', target: 's6', label: 'No' },
      { source: 's9', target: 's10' },
      { source: 's10', target: 's11' },
    ]
  ),
  buildTemplate(
    'tpl-sdlc',
    'Software Development Lifecycle',
    'Structured engineering delivery pipeline from requirement specification through QA testing and production release.',
    'Software Workflows',
    [
      { id: 'd1', shape: 'start-end', label: 'Project Kickoff' },
      { id: 'd2', shape: 'document', label: 'Gather Requirements' },
      { id: 'd3', shape: 'process', label: 'System Architecture & Design' },
      { id: 'd4', shape: 'process', label: 'Implementation & Code Review' },
      { id: 'd5', shape: 'subprocess', label: 'Run Automated & QA Tests' },
      { id: 'd6', shape: 'decision', label: 'All Checks Passing?' },
      { id: 'd7', shape: 'process', label: 'Fix Defects & Refactor' },
      { id: 'd8', shape: 'process', label: 'Deploy to Production' },
      { id: 'd9', shape: 'database', label: 'Monitor Telemetry & Logs' },
      { id: 'd10', shape: 'start-end', label: 'Release Complete' },
    ],
    [
      { source: 'd1', target: 'd2' },
      { source: 'd2', target: 'd3' },
      { source: 'd3', target: 'd4' },
      { source: 'd4', target: 'd5' },
      { source: 'd5', target: 'd6' },
      { source: 'd6', target: 'd8', label: 'Yes' },
      { source: 'd6', target: 'd7', label: 'No' },
      { source: 'd7', target: 'd5' },
      { source: 'd8', target: 'd9' },
      { source: 'd9', target: 'd10' },
    ]
  ),
  buildTemplate(
    'tpl-student-exam',
    'Student Examination Process',
    'Academic assessment flow covering hall ticket validation, paper grading, and retake evaluation.',
    'Education',
    [
      { id: 'e1', shape: 'start-end', label: 'Exam Scheduled' },
      { id: 'e2', shape: 'document', label: 'Verify Hall Ticket' },
      { id: 'e3', shape: 'process', label: 'Complete Examination' },
      { id: 'e4', shape: 'subprocess', label: 'Evaluate Answer Sheet' },
      { id: 'e5', shape: 'decision', label: 'Score >= Passing Mark?' },
      { id: 'e6', shape: 'document', label: 'Generate Grade Transcript' },
      { id: 'e7', shape: 'process', label: 'Schedule Supplementary Exam' },
      { id: 'e8', shape: 'database', label: 'Archive Academic Record' },
      { id: 'e9', shape: 'start-end', label: 'Publish Results' },
    ],
    [
      { source: 'e1', target: 'e2' },
      { source: 'e2', target: 'e3' },
      { source: 'e3', target: 'e4' },
      { source: 'e4', target: 'e5' },
      { source: 'e5', target: 'e6', label: 'Yes' },
      { source: 'e5', target: 'e7', label: 'No' },
      { source: 'e6', target: 'e8' },
      { source: 'e7', target: 'e8' },
      { source: 'e8', target: 'e9' },
    ]
  ),
  buildTemplate(
    'tpl-calculator-algo',
    'Simple Calculator Algorithm',
    'Classic programming logic flowchart parsing operands, checking divide-by-zero guards, and printing output.',
    'Algorithms',
    [
      { id: 'c1', shape: 'start-end', label: 'Start' },
      { id: 'c2', shape: 'input-output', label: 'Read A, Operator, B' },
      { id: 'c3', shape: 'decision', label: 'Operator is / ?' },
      { id: 'c4', shape: 'decision', label: 'Is B == 0?' },
      { id: 'c5', shape: 'input-output', label: 'Print Division Error' },
      { id: 'c6', shape: 'process', label: 'Result = A / B' },
      { id: 'c7', shape: 'process', label: 'Compute +, -, or *' },
      { id: 'c8', shape: 'input-output', label: 'Display Result' },
      { id: 'c9', shape: 'start-end', label: 'End' },
    ],
    [
      { source: 'c1', target: 'c2' },
      { source: 'c2', target: 'c3' },
      { source: 'c3', target: 'c4', label: 'Yes' },
      { source: 'c3', target: 'c7', label: 'No' },
      { source: 'c4', target: 'c5', label: 'Yes' },
      { source: 'c4', target: 'c6', label: 'No' },
      { source: 'c5', target: 'c9' },
      { source: 'c6', target: 'c8' },
      { source: 'c7', target: 'c8' },
      { source: 'c8', target: 'c9' },
    ]
  ),
  buildTemplate(
    'tpl-user-registration',
    'User Registration Workflow',
    'Account onboarding sequence with email uniqueness validation, password hashing, and verification link.',
    'Login and Authentication',
    [
      { id: 'u1', shape: 'start-end', label: 'Visit Sign Up' },
      { id: 'u2', shape: 'manual-input', label: 'Enter Name, Email & Password' },
      { id: 'u3', shape: 'decision', label: 'Input Format Valid?' },
      { id: 'u4', shape: 'process', label: 'Show Validation Hints' },
      { id: 'u5', shape: 'database', label: 'Check Existing Email' },
      { id: 'u6', shape: 'decision', label: 'Email Available?' },
      { id: 'u7', shape: 'process', label: 'Hash Password & Create User' },
      { id: 'u8', shape: 'document', label: 'Send Verification Email' },
      { id: 'u9', shape: 'start-end', label: 'Account Activated' },
    ],
    [
      { source: 'u1', target: 'u2' },
      { source: 'u2', target: 'u3' },
      { source: 'u3', target: 'u5', label: 'Yes' },
      { source: 'u3', target: 'u4', label: 'No' },
      { source: 'u4', target: 'u2' },
      { source: 'u5', target: 'u6' },
      { source: 'u6', target: 'u7', label: 'Yes' },
      { source: 'u6', target: 'u4', label: 'No' },
      { source: 'u7', target: 'u8' },
      { source: 'u8', target: 'u9' },
    ]
  ),
  buildTemplate(
    'tpl-decision-making',
    'Decision-Making Flowchart',
    'Structured prioritization tree evaluating impact, technical effort, and risk before committing work.',
    'Decision Trees',
    [
      { id: 'm1', shape: 'start-end', label: 'New Proposal' },
      { id: 'm2', shape: 'preparation', label: 'Define Success Criteria' },
      { id: 'm3', shape: 'decision', label: 'High Strategic Impact?' },
      { id: 'm4', shape: 'decision', label: 'Effort Under 2 Weeks?' },
      { id: 'm5', shape: 'process', label: 'Execute Immediately' },
      { id: 'm6', shape: 'process', label: 'Break Into Milestones' },
      { id: 'm7', shape: 'decision', label: 'Low Risk Quick Win?' },
      { id: 'm8', shape: 'delay', label: 'Schedule in Backlog' },
      { id: 'm9', shape: 'process', label: 'Decline & Document Why' },
      { id: 'm10', shape: 'start-end', label: 'Decision Recorded' },
    ],
    [
      { source: 'm1', target: 'm2' },
      { source: 'm2', target: 'm3' },
      { source: 'm3', target: 'm4', label: 'Yes' },
      { source: 'm3', target: 'm7', label: 'No' },
      { source: 'm4', target: 'm5', label: 'Yes' },
      { source: 'm4', target: 'm6', label: 'No' },
      { source: 'm7', target: 'm8', label: 'Yes' },
      { source: 'm7', target: 'm9', label: 'No' },
      { source: 'm5', target: 'm10' },
      { source: 'm6', target: 'm10' },
      { source: 'm8', target: 'm10' },
      { source: 'm9', target: 'm10' },
    ]
  ),
  buildTemplate(
    'tpl-employee-recruitment',
    'Employee Recruitment Process',
    'Hiring pipeline from requisition approval and resume screening to technical interviews and offer signing.',
    'Business Processes',
    [
      { id: 'r1', shape: 'start-end', label: 'Role Approved' },
      { id: 'r2', shape: 'document', label: 'Publish Job Description' },
      { id: 'r3', shape: 'process', label: 'Screen Resumes' },
      { id: 'r4', shape: 'decision', label: 'Candidate Shortlisted?' },
      { id: 'r5', shape: 'subprocess', label: 'Technical & Culture Interviews' },
      { id: 'r6', shape: 'decision', label: 'Hiring Panel Approves?' },
      { id: 'r7', shape: 'document', label: 'Extend Formal Offer' },
      { id: 'r8', shape: 'process', label: 'Send Polite Rejection' },
      { id: 'r9', shape: 'start-end', label: 'Begin Onboarding' },
    ],
    [
      { source: 'r1', target: 'r2' },
      { source: 'r2', target: 'r3' },
      { source: 'r3', target: 'r4' },
      { source: 'r4', target: 'r5', label: 'Yes' },
      { source: 'r4', target: 'r8', label: 'No' },
      { source: 'r5', target: 'r6' },
      { source: 'r6', target: 'r7', label: 'Yes' },
      { source: 'r6', target: 'r8', label: 'No' },
      { source: 'r7', target: 'r9' },
    ]
  ),
  buildTemplate(
    'tpl-binary-search',
    'Binary Search Algorithm',
    'O(log n) divide-and-conquer search loop over a sorted array with midpoint comparison and bounds updates.',
    'Programming Logic',
    [
      { id: 'b1', shape: 'start-end', label: 'Start' },
      { id: 'b2', shape: 'input-output', label: 'Input Sorted Array & Target' },
      { id: 'b3', shape: 'preparation', label: 'low = 0, high = n - 1' },
      { id: 'b4', shape: 'decision', label: 'low <= high?' },
      { id: 'b5', shape: 'process', label: 'mid = floor((low + high) / 2)' },
      { id: 'b6', shape: 'decision', label: 'arr[mid] == target?' },
      { id: 'b7', shape: 'decision', label: 'arr[mid] < target?' },
      { id: 'b8', shape: 'process', label: 'low = mid + 1' },
      { id: 'b9', shape: 'process', label: 'high = mid - 1' },
      { id: 'b10', shape: 'input-output', label: 'Return mid (Found)' },
      { id: 'b11', shape: 'input-output', label: 'Return -1 (Not Found)' },
      { id: 'b12', shape: 'start-end', label: 'End' },
    ],
    [
      { source: 'b1', target: 'b2' },
      { source: 'b2', target: 'b3' },
      { source: 'b3', target: 'b4' },
      { source: 'b4', target: 'b5', label: 'Yes' },
      { source: 'b4', target: 'b11', label: 'No' },
      { source: 'b5', target: 'b6' },
      { source: 'b6', target: 'b10', label: 'Yes' },
      { source: 'b6', target: 'b7', label: 'No' },
      { source: 'b7', target: 'b8', label: 'Yes' },
      { source: 'b7', target: 'b9', label: 'No' },
      { source: 'b8', target: 'b4' },
      { source: 'b9', target: 'b4' },
      { source: 'b10', target: 'b12' },
      { source: 'b11', target: 'b12' },
    ]
  ),
];

export const TEMPLATE_CATEGORIES: DiagramTemplate['category'][] = [
  'Algorithms',
  'Programming Logic',
  'Business Processes',
  'Login and Authentication',
  'Decision Trees',
  'Software Workflows',
  'Education',
  'System Processes',
];
