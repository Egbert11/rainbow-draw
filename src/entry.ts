import { activities, childMode } from './childMode'
childMode(() => import('./main.tsx'), false, activities['rainbow-draw'])
