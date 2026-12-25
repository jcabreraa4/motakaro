import { config } from '@workspace/eslint/react';

// Ignore pdfcn Files
export default [...config, { ignores: ['src/components/pdf/**', 'src/lib/**', 'src/types/**'] }];
