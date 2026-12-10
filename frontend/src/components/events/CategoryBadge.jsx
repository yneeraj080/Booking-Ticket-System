import { categoryLabel, categoryStyle } from '../../utils/categories.js';
import { Badge } from '../ui/Badge.jsx';

export function CategoryBadge({ category }) {
  return <Badge className={categoryStyle(category).badge}>{categoryLabel(category)}</Badge>;
}
