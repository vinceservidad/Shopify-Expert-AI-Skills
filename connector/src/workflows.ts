import { ConnectorError } from './shopify.js';

export const WORKFLOW_IDS = ['client_setup', 'daily_work_plan', 'product_listing_check', 'catalog_review',
  'stock_review', 'customer_reply', 'end_of_day_handover', 'va_training', 'competitor_review', 'profit_review'] as const;
export type WorkflowId = typeof WORKFLOW_IDS[number];
export type Workflow = {
  id: WorkflowId; title: string; purpose: string; owner_skill: string; reference: string;
  required_inputs: readonly string[]; optional_inputs: readonly string[]; evidence_tools: readonly string[];
  steps: readonly string[]; output_sections: readonly string[]; qa: readonly string[];
};
const targetRead = ['shopify_connection_status', 'shopify_get_shop'];
const productReads = [...targetRead, 'shopify_search_products', 'shopify_get_product_details', 'shopify_get_product_variants'];
const stockReads = [...productReads, 'shopify_get_inventory_levels'];
const orderReads = [...targetRead, 'shopify_list_order_summaries', 'shopify_get_order_details'];

/** Task instructions, not a scheduler or a store-action engine. No client content is stored here. */
export const WORKFLOWS: readonly Workflow[] = [
  {
    id: 'client_setup', title: "Set up my client's work guide", purpose: 'Build a reusable client brief and approval map from facts the client provides.',
    owner_skill: 'shopify-va', reference: 'references/client-setup.md',
    required_inputs: ['assigned_tasks', 'approval_roles'], optional_inputs: ['client_brief', 'brand_voice', 'policies', 'escalation_roles', 'store_identity'], evidence_tools: targetRead,
    steps: ['Collect assigned tasks and approval roles.', 'Record brand, policy, and store details with source dates.', 'Mark missing instructions and escalation roles.', 'Keep the brief in the client chat or project files for owner review.'],
    output_sections: ['Client brief draft', 'Task checklist', 'Approval and escalation roles', 'Missing information'],
    qa: ['Never request owner passwords or unnecessary customer data.', 'A prepared brief grants no new permissions.', 'Do not invent client policies or approval roles.'],
  },
  {
    id: 'daily_work_plan', title: "Plan today's work", purpose: 'Sort an on-demand task list using approved deadlines and real evidence.',
    owner_skill: 'shopify-va', reference: 'references/daily-work-plan.md',
    required_inputs: ['task_queue'], optional_inputs: ['client_work_guide', 'deadlines', 'prior_handover', 'stock_thresholds', 'source_cutoff'], evidence_tools: [...stockReads, 'shopify_list_order_summaries', 'shopify_get_order_details'],
    steps: ['Confirm the task queue, target, and cutoff.', 'Use only relevant supplied or connected evidence.', 'Separate urgent work, blocked work, and owner decisions.', 'Prepare the plan without starting a scheduled or unattended run.'],
    output_sections: ['Prioritized task list', 'Evidence and coverage', 'Blocked work', 'Owner decisions'],
    qa: ['Do not invent deadlines or stock thresholds.', 'State filters, read time, and partial coverage.', 'A planned task is not a completed action.'],
  },
  {
    id: 'product_listing_check', title: 'Check this product listing', purpose: 'Check listing details against approved product facts and draft fixes for review.',
    owner_skill: 'shopify-product-listing', reference: 'references/product-listing-check.md',
    required_inputs: ['approved_product_facts', 'product_record'], optional_inputs: ['listing_requirements', 'brand_voice'], evidence_tools: productReads,
    steps: ['Confirm the product and approved source.', 'Compare description, media, search details, and variant evidence.', 'Flag unsupported claims and missing fields instead of guessing.', 'Draft fixes and confirm the exact product before handing off any store edits.'],
    output_sections: ['Source comparison', 'Listing issues', 'Proposed corrections', 'Missing facts', 'Review checklist'],
    qa: ['Do not invent claims, prices, product specifications, or missing media.', 'One media or variant page is not complete coverage.', 'A draft correction has not been saved or published.'],
  },
  {
    id: 'catalog_review', title: 'Review my product catalog', purpose: 'Find catalog errors inside the exact pages you inspect.',
    owner_skill: 'shopify-catalog-operations', reference: 'references/catalog-review.md',
    required_inputs: ['catalog_scope', 'catalog_records'], optional_inputs: ['catalog_standards', 'approval_roles'], evidence_tools: productReads,
    steps: ['Record the inspected scope, filters, and pagination.', 'Check identifiers and listing consistency against approved catalog rules.', 'Separate confirmed errors from warnings that need an owner decision.', 'Prepare a correction plan with protected identifiers and verification steps.'],
    output_sections: ['Coverage', 'Confirmed conflicts', 'Warnings and missing rules', 'Proposed correction plan'],
    qa: ['Duplicate checks apply only to inspected records.', 'Missing SKUs are not automatically errors when client requirements are unknown.', 'Preserve handles, identifiers, and unrelated fields.'],
  },
  {
    id: 'stock_review', title: 'Review stock', purpose: 'Check inventory counts and tracking rules against client stock limits.',
    owner_skill: 'shopify-catalog-operations', reference: 'references/stock-review.md',
    required_inputs: ['stock_scope', 'inventory_records', 'stock_thresholds'], optional_inputs: ['sales_history', 'lead_times', 'approval_roles'], evidence_tools: stockReads,
    steps: ['Confirm products, locations, and owner thresholds.', 'Check tracking and stock counts separately for available, on-hand, and committed inventory.', 'Mark untracked items, negative quantities, and incomplete pages for review.', 'Require sales evidence and lead times before proposing a reorder quantity.'],
    output_sections: ['Coverage and locations', 'Stock exceptions', 'Unknowns', 'Owner decisions'],
    qa: ['Never invent thresholds, demand, or lead times.', 'Untracked inventory is not confirmed out of stock.', 'Do not change quantities or place purchase orders.'],
  },
  {
    id: 'customer_reply', title: 'Help me answer this customer', purpose: 'Draft a policy-backed customer reply and flag owner escalations.',
    owner_skill: 'shopify-support', reference: 'references/customer-reply.md',
    required_inputs: ['customer_message', 'approved_policies'], optional_inputs: ['verified_order_facts', 'verified_tracking_facts', 'brand_voice', 'escalation_roles'], evidence_tools: orderReads,
    steps: ['Use a redacted message and the applicable approved policy.', 'Verify order facts only when the question needs them.', 'Use a holding draft when policy or shipping evidence is missing.', 'Separate the customer-facing draft from internal escalation and actions needing approval.'],
    output_sections: ['Reply draft', 'Verified facts', 'Unknowns and policy basis', 'Internal escalation'],
    qa: ['Fulfilled does not prove shipped or delivered; PENDING does not verify payment processing or receipt.', 'Do not invent a delivery date, policy exception, or service promise.', 'Never claim a message was sent, an order changed, or a refund issued without evidence.'],
  },
  {
    id: 'end_of_day_handover', title: 'Prepare my end-of-day handover', purpose: 'Summarize real task states and proof without guessing what finished.',
    owner_skill: 'shopify-va', reference: 'references/end-of-day-handover.md',
    required_inputs: ['task_log'], optional_inputs: ['verification_evidence', 'blocked_tasks', 'priorities'], evidence_tools: [...stockReads, 'shopify_list_order_summaries', 'shopify_get_order_details'],
    steps: ['Compare each task against what was asked for.', 'Separate drafts, verified changes, and unverified claims.', 'Record blockers, failed edits, and approval needs.', 'List the next owner and action using the client\'s preferred report format when provided.'],
    output_sections: ['Drafts ready', 'Verified changes', 'Blocked or unverified work', 'Next actions'],
    qa: ['A save claim or plan is not verification.', 'Keep failed edits marked as failed or blocked; only a later store read confirms nothing changed.', 'A completed draft task is not a published store change.'],
  },
  {
    id: 'va_training', title: 'Train a new VA', purpose: 'Build supervised practice tasks, edge cases, and reviewer checklists.',
    owner_skill: 'shopify-va-training', reference: 'references/va-training.md',
    required_inputs: ['role_charter', 'current_sops'], optional_inputs: ['approved_policies', 'reviewer_criteria', 'learner_baseline', 'practice_environment'], evidence_tools: [],
    steps: ['Confirm the role, permitted work, and existing instructions.', 'Use sanitized practice data or the named test environment.', 'Prepare normal and exception tasks with review criteria.', 'Have the reviewer check the finished practice work before granting more access.'],
    output_sections: ['Practice plan', 'Task instructions', 'Exception exercises', 'Reviewer checklist'],
    qa: ['Exercises and quiz completion do not certify expertise.', 'Do not grant store access or assume the learner is ready for live work.', 'Keep learner and customer information private.'],
  },
  {
    id: 'competitor_review', title: 'Compare a competitor’s storefront', purpose: 'Reverse engineer a public product page and propose an original test.',
    owner_skill: 'shopify-product-research', reference: 'references/competitor-review.md',
    required_inputs: ['public_evidence', 'our_offer'], optional_inputs: ['screenshot', 'customer_language', 'market', 'baseline'], evidence_tools: [],
    steps: ['Check the source, date and comparable variant.', 'Trace the buyer journey and message order.', 'Assess visible hierarchy only from supplied visuals.', 'Compare verified claims and draft one reversible test.'],
    output_sections: ['Sources and gaps', 'Message and visual hierarchy', 'Original angle', 'Test and stop rule'],
    qa: ['Ask for an excerpt if the link cannot be inspected.', 'Keep layout unknown without visuals. Never infer sales from design.', 'Obtain owner approval before any change.'],
  },
  {
    id: 'profit_review', title: 'Explain a change in earnings', purpose: 'Reconcile sales, refunds and costs across comparable periods.',
    owner_skill: 'shopify-analytics', reference: 'references/profit-review.md',
    required_inputs: ['periods', 'sales_basis', 'cost_breakdown'], optional_inputs: ['refund_basis', 'ad_spend', 'order_mix', 'fixed_expenses'], evidence_tools: [],
    steps: ['Match scope, currency and reporting boundaries.', 'Verify refund treatment and missing costs.', 'Bridge sales to contribution for both periods.', 'Identify the best supported driver and next evidence check.'],
    output_sections: ['Scope and missing records', 'Contribution bridge', 'Alternative explanations', 'Owner and next check'],
    qa: ['Deduct each refund once.', 'Keep unknown costs separate from zero.', 'Withhold profit conclusions without complete expenses. Do not change budgets.'],
  },
];

export function listWorkflows() {
  return WORKFLOWS.map(({ id, title, purpose, owner_skill, reference, required_inputs, optional_inputs, output_sections, evidence_tools }) => ({
    id, title, purpose, owner_skill, reference, required_inputs: [...required_inputs], optional_inputs: [...optional_inputs],
    output_sections: [...output_sections], evidence_tools: [...evidence_tools],
  }));
}

export async function prepareWorkflow(
  workflowId: string, providedInputKeys: readonly string[], readGuide: (name: string, resource?: string) => Promise<string>,
) {
  const workflow = WORKFLOWS.find(item => item.id === workflowId);
  if (!workflow) throw new ConnectorError('INVALID_WORKFLOW', 'Choose a workflow from list_shopify_va_workflows.');
  if (providedInputKeys.length > 30 || providedInputKeys.some(key => !/^[a-z][a-z0-9_]{0,63}$/.test(key)
      || ![...workflow.required_inputs, ...workflow.optional_inputs].includes(key))) {
    throw new ConnectorError('INVALID_WORKFLOW_INPUT', 'Provide only input names listed for the selected workflow, not client document content.');
  }
  const provided = [...new Set(providedInputKeys)];
  const [skill, guide] = await Promise.all([readGuide(workflow.owner_skill, 'SKILL.md'), readGuide(workflow.owner_skill, workflow.reference)]);
  const missing = workflow.required_inputs.filter(key => !provided.includes(key));
  const blockers: string[] = [];
  if (workflowId === 'competitor_review') {
    if (missing.includes('public_evidence')) blockers.push('Request a dated public excerpt before comparing claims.');
    if (missing.includes('our_offer')) blockers.push('Limit the review to observations until our offer is supplied.');
    if (!provided.includes('screenshot')) blockers.push('Visual hierarchy unknown. Request a screenshot and device. Text analysis can continue.');
  }
  if (workflowId === 'profit_review') {
    if (missing.length) blockers.push('Hold the comparison until both periods, sales basis and costs are available.');
    if (!provided.includes('refund_basis')) blockers.push('Confirm which refunds are already deducted before calculating contribution.');
    if (!provided.includes('ad_spend')) blockers.push('Confirm ad spend or a verified zero before reporting contribution after ads.');
    if (!provided.includes('fixed_expenses')) blockers.push('Report contribution only. Profit is unknown.');
  }
  return {
    workflow_id: workflow.id, title: workflow.title, purpose: workflow.purpose, owner_skill: workflow.owner_skill,
    reference: workflow.reference, required_inputs: [...workflow.required_inputs], optional_inputs: [...workflow.optional_inputs],
    provided_input_keys: provided, missing_inputs: missing, review_blockers: blockers,
    inputs_verified: false, input_note: 'Input names mean the information is available in the client chat or project. They do not verify its contents.',
    mode: 'read-only-or-draft', client_context_storage: 'chat-or-project-files',
    relevant_guides: [{ name: workflow.owner_skill, resource: 'SKILL.md' }, { name: workflow.owner_skill, resource: workflow.reference }],
    guidance: `Owner skill instructions:\n\n${skill}\n\nWorkflow instructions:\n\n${guide}`,
    steps: [...workflow.steps], output_sections: [...workflow.output_sections], qa: [...workflow.qa], evidence_tools: [...workflow.evidence_tools],
    external_edit_handoff: {
      authorized_by_this_tool: false,
      requirements: ['A separate authorized editing connection supporting the action.', 'The correct store and exact target.',
        'User approval for the named change.', 'Verification of the saved or live result before reporting that state.'],
    },
    warning: 'This tool prepares instructions only. It does not analyze client files, verify input facts, fetch store data, schedule work, or perform actions.',
  };
}
