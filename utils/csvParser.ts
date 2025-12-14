import { CsvRow } from "../types";

export const parseCsv = (content: string): CsvRow[] => {
  const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 2) return [];

  // Assume first row is header
  // Expected headers: ngoId, month, region, peopleHelped, eventsConducted, fundsUtilized
  const headers = lines[0].split(',').map(h => h.trim());
  
  const data: CsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    
    // Allow for some flexibility, but we need enough columns
    if (values.length < 5) continue;

    const row: any = {};
    
    // Try to map by header name if possible
    headers.forEach((header, index) => {
      const key = header.replace(/["']/g, "").toLowerCase();
      if (values[index] !== undefined) {
         // Map common variations
         if (key.includes('ngo')) row.ngoId = values[index];
         else if (key.includes('month')) row.month = values[index];
         else if (key.includes('region')) row.region = values[index];
         else if (key.includes('people') || key.includes('helped')) row.peopleHelped = values[index];
         else if (key.includes('event')) row.eventsConducted = values[index];
         else if (key.includes('fund')) row.fundsUtilized = values[index];
      }
    });

    // Fallback if header mapping failed or using direct indices for specific format
    // Format: ngoId, month, region, peopleHelped, eventsConducted, fundsUtilized
    if (!row.ngoId && values.length >= 6) {
        row.ngoId = values[0];
        row.month = values[1];
        row.region = values[2];
        row.peopleHelped = values[3];
        row.eventsConducted = values[4];
        row.fundsUtilized = values[5];
    } 
    // Legacy support (no region): ngoId, month, peopleHelped, eventsConducted, fundsUtilized
    else if (!row.ngoId && values.length === 5) {
        row.ngoId = values[0];
        row.month = values[1];
        row.region = 'Unknown';
        row.peopleHelped = values[2];
        row.eventsConducted = values[3];
        row.fundsUtilized = values[4];
    }

    if (row.ngoId && row.month) {
        data.push({
            ngoId: row.ngoId,
            month: row.month,
            region: row.region || 'Unknown',
            peopleHelped: row.peopleHelped,
            eventsConducted: row.eventsConducted,
            fundsUtilized: row.fundsUtilized
        });
    }
  }

  return data;
};