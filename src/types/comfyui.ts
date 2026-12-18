export type WorkflowId = 't2i' | 'i2v' | 'i3d';

/** Type de donnée qui sort d'un nœud : donne la couleur du câble (--wire-* dans index.css) */
export type WireType = 'conditioning' | 'latent' | 'image' | 'mesh';

export interface WorkflowNode {
  label: string;
  text: string;
  /** Absent sur le dernier nœud */
  out?: WireType;
}

export interface ComfyUIWorkflow {
  id: WorkflowId;
  title: string;
  lead: string;
  nodes: WorkflowNode[];
}
