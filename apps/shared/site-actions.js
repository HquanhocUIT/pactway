let snapshot = () => ({ ready: false })
export function setReader(read) {
  snapshot = read
}
export function registerActions(actions) {
  actions.register({
    name: 'read_state',
    description:
      'Read current event constraints, pricing, availability and demo reservation status on this site.',
    effect: 'read',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    execute: () => structuredClone(snapshot()),
  })
}
