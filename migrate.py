import os
import shutil
import re

bolt_dir = r'c:\Users\HP\Downloads\project-bolt-sb1-jmtrfrhu\project'
intelearn_dir = r'c:\Users\HP\Downloads\intelearn (1)\intelearn'

def copy_file(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if os.path.exists(src):
        shutil.copy2(src, dst)

def copy_dir(src, dst):
    if os.path.exists(src):
        if os.path.exists(dst):
            shutil.rmtree(dst)
        shutil.copytree(src, dst)

copy_file(os.path.join(bolt_dir, 'src', 'pages', 'Landing.tsx'), os.path.join(intelearn_dir, 'src', 'pages', 'Landing.tsx'))
copy_dir(os.path.join(bolt_dir, 'src', 'components', 'landing'), os.path.join(intelearn_dir, 'src', 'components', 'landing'))
copy_dir(os.path.join(bolt_dir, 'src', 'components', 'layout'), os.path.join(intelearn_dir, 'src', 'components', 'landing-layout'))
copy_dir(os.path.join(bolt_dir, 'src', 'components', 'ui'), os.path.join(intelearn_dir, 'src', 'components', 'landing-ui'))
copy_file(os.path.join(bolt_dir, 'src', 'hooks', 'useLenis.ts'), os.path.join(intelearn_dir, 'src', 'hooks', 'useLenis.ts'))
copy_file(os.path.join(bolt_dir, 'src', 'lib', 'animations.ts'), os.path.join(intelearn_dir, 'src', 'lib', 'animations.ts'))
copy_file(os.path.join(bolt_dir, 'src', 'lib', 'utils.ts'), os.path.join(intelearn_dir, 'src', 'lib', 'bolt-utils.ts'))

def replace_in_file(filepath, replacements):
    if not os.path.exists(filepath): return
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    for old, new in replacements:
        content = content.replace(old, new)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

replacements = [
    ('@/components/layout/', '@/components/landing-layout/'),
    ('@/components/ui/', '@/components/landing-ui/'),
    ('@/store/ThemeContext', '@/components/ThemeProvider'),
    ('@/lib/utils', '@/lib/bolt-utils')
]

for root, _, files in os.walk(os.path.join(intelearn_dir, 'src')):
    for file in files:
        if file.endswith(('.tsx', '.ts')):
            replace_in_file(os.path.join(root, file), replacements)

app_tsx = os.path.join(intelearn_dir, 'src', 'App.tsx')
with open(app_tsx, 'r', encoding='utf-8') as f:
    app_content = f.read()

if 'import { Landing }' not in app_content and 'import Landing' not in app_content:
    app_content = app_content.replace('import NotFound from "./pages/NotFound";', 'import NotFound from "./pages/NotFound";\nimport { Landing } from "./pages/Landing";')
    app_content = app_content.replace('<Route path="/" element={<Dashboard />} />', '<Route path="/" element={<Landing />} />\n              <Route path="/landing" element={<Landing />} />')
    with open(app_tsx, 'w', encoding='utf-8') as f:
        f.write(app_content)

print('Copy and rewrites complete')
