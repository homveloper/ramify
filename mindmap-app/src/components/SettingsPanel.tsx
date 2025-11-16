import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

interface SettingsPanelProps {
  settings: {
    layoutType: 'radial' | 'horizontal' | 'vertical' | 'tree';
    lineStyle: 'curved' | 'straight' | 'angular';
    lineWidth: number;
    colorTheme: string;
    nodeStyle: 'rounded' | 'rectangle' | 'circle' | 'hexagon';
    nodeSpacing: number;
    fontSize: number;
    showGrid: boolean;
    showShadow: boolean;
    bgColor: string;
    gridColor: string;
    nodeColor: string;
    textColor: string;
    lineColor: string;
  };
  onSettingsChange: (settings: any) => void;
}

export function SettingsPanel({ settings, onSettingsChange }: SettingsPanelProps) {
  const updateSetting = (key: string, value: any) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <div className="flex flex-col h-full bg-white border-l">
      <div className="px-4 py-3 bg-slate-700 text-white">
        <h2 className="text-lg font-semibold">⚙️ 설정</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* 레이아웃 설정 */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold">레이아웃</Label>
          <Select value={settings.layoutType} onValueChange={(value) => updateSetting('layoutType', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="radial">방사형</SelectItem>
              <SelectItem value="horizontal">좌우형</SelectItem>
              <SelectItem value="vertical">단방향 (세로)</SelectItem>
              <SelectItem value="tree">트리형</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 연결선 스타일 */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold">연결선 스타일</Label>
          <Select value={settings.lineStyle} onValueChange={(value) => updateSetting('lineStyle', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="curved">곡선</SelectItem>
              <SelectItem value="straight">직선</SelectItem>
              <SelectItem value="angular">꺾은선</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 연결선 두께 */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold">연결선 두께: {settings.lineWidth}</Label>
          <Slider
            value={[settings.lineWidth]}
            onValueChange={(value) => updateSetting('lineWidth', value[0])}
            min={1}
            max={5}
            step={1}
          />
        </div>

        {/* 컬러 테마 */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold">컬러 테마</Label>
          <Select value={settings.colorTheme} onValueChange={(value) => updateSetting('colorTheme', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="default">기본</SelectItem>
              <SelectItem value="ocean">오션</SelectItem>
              <SelectItem value="forest">포레스트</SelectItem>
              <SelectItem value="sunset">선셋</SelectItem>
              <SelectItem value="monochrome">모노크롬</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 커스텀 색상 */}
        <div className="space-y-3">
          <Label className="text-sm font-semibold">커스텀 색상</Label>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">배경색</Label>
              <input
                type="color"
                value={settings.bgColor}
                onChange={(e) => updateSetting('bgColor', e.target.value)}
                className="w-full h-10 rounded border cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">그리드색</Label>
              <input
                type="color"
                value={settings.gridColor}
                onChange={(e) => updateSetting('gridColor', e.target.value)}
                className="w-full h-10 rounded border cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">노드색</Label>
              <input
                type="color"
                value={settings.nodeColor}
                onChange={(e) => updateSetting('nodeColor', e.target.value)}
                className="w-full h-10 rounded border cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">텍스트색</Label>
              <input
                type="color"
                value={settings.textColor}
                onChange={(e) => updateSetting('textColor', e.target.value)}
                className="w-full h-10 rounded border cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">연결선색</Label>
              <input
                type="color"
                value={settings.lineColor}
                onChange={(e) => updateSetting('lineColor', e.target.value)}
                className="w-full h-10 rounded border cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* 노드 스타일 */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold">노드 스타일</Label>
          <Select value={settings.nodeStyle} onValueChange={(value) => updateSetting('nodeStyle', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rounded">둥근 사각형</SelectItem>
              <SelectItem value="rectangle">사각형</SelectItem>
              <SelectItem value="circle">원형</SelectItem>
              <SelectItem value="hexagon">육각형</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 노드 간격 */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold">노드 간격: {settings.nodeSpacing}</Label>
          <Slider
            value={[settings.nodeSpacing]}
            onValueChange={(value) => updateSetting('nodeSpacing', value[0])}
            min={50}
            max={300}
            step={10}
          />
        </div>

        {/* 폰트 크기 */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold">폰트 크기: {settings.fontSize}</Label>
          <Slider
            value={[settings.fontSize]}
            onValueChange={(value) => updateSetting('fontSize', value[0])}
            min={10}
            max={24}
            step={1}
          />
        </div>

        {/* 그리드 표시 */}
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">모눈종이 그리드</Label>
          <Switch
            checked={settings.showGrid}
            onCheckedChange={(checked) => updateSetting('showGrid', checked)}
          />
        </div>

        {/* 그림자 효과 */}
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">노드 그림자</Label>
          <Switch
            checked={settings.showShadow}
            onCheckedChange={(checked) => updateSetting('showShadow', checked)}
          />
        </div>
      </div>
    </div>
  );
}
