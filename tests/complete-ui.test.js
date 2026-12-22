import test from 'node:test';
import assert from 'node:assert/strict';
import * as ChaiUI from '../frameworks/web/chaiui.js';

test('ChaiUI exports complete production component kit', () => {
  const required = [
    // Core
    'ChaiUparNeeche', 'ChaiAajuBaju', 'ChaiDabba', 'ChaiShabd', 'ChaiDabaao',
    // Scale & Commerce
    'ChaiSoochi', 'ChaiTasveer', 'ChaiTabBaar', 'ChaiSheet', 'ChaiNaksha', 'ChaiYatra',
    'ChaiStepper', 'ChaiRating',
    // Forms & Pickers
    'ChaiInput', 'ChaiSearch', 'ChaiCheck', 'ChaiSwitch', 'ChaiRadio', 'ChaiChuno',
    'ChaiSlider', 'ChaiTaareekh', 'ChaiSamay',
    // Feedback & Overlays
    'ChaiToast', 'ChaiDialog', 'ChaiTooltip', 'ChaiSpinner', 'ChaiProgress',
    'ChaiSkeleton', 'ChaiKhaali',
    // Navigation & Layout
    'ChaiDrawer', 'ChaiBreadcrumbs', 'ChaiPagination', 'ChaiDivider', 'ChaiSpacer',
    'ChaiScroll', 'ChaiGrid', 'ChaiFab',
    // Data Display
    'ChaiBadge', 'ChaiChip', 'ChaiAvatar', 'ChaiAccordion', 'ChaiTalika', 'ChaiStat',
    // System
    'jeevanJodo', 'ChaiPrasar', 'peecheChalaao', 'mukhyaMeinChalaao', 'rakhoData', 'laoData',
  ];
  const missing = required.filter((name) => typeof ChaiUI[name] !== 'function');
  assert.deepEqual(missing, []);
});
