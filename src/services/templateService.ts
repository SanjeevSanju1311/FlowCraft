import { DIAGRAM_TEMPLATES } from '../data/templates';
import type { Diagram, DiagramTemplate } from '../types/diagram';
import { deepClone } from '../utils/helpers';
import { diagramService } from './diagramService';

export const templateService = {
  getAll(): DiagramTemplate[] {
    return DIAGRAM_TEMPLATES;
  },

  getById(id: string): DiagramTemplate | undefined {
    return DIAGRAM_TEMPLATES.find((t) => t.id === id);
  },

  async createDiagramFromTemplate(templateId: string): Promise<Diagram | undefined> {
    const template = this.getById(templateId);
    if (!template) return undefined;

    return diagramService.create({
      title: template.title,
      nodes: deepClone(template.nodes),
      edges: deepClone(template.edges),
      viewport: { x: 0, y: 0, zoom: 0.9 },
    });
  },
};
