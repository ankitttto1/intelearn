import os

intelearn_dir = r'c:\Users\HP\Downloads\intelearn (1)\intelearn\src'

def replace_in_file(filepath, replacements):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    changed = False
    for old, new in replacements:
        if old in content:
            content = content.replace(old, new)
            changed = True
    if changed:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)

replacements = [
    ('to="/signup"', 'to="/auth"'),
    ('to="/login"', 'to="/auth"'),
    ('to="/app"', 'to="/dashboard"'),
    ('href="/signup"', 'href="/auth"'),
    ('href="/login"', 'href="/auth"'),
    ('href="/app"', 'href="/dashboard"')
]

files_to_fix = [os.path.join(intelearn_dir, 'pages', 'Landing.tsx')]
for root, _, files in os.walk(os.path.join(intelearn_dir, 'components', 'landing-layout')):
    for file in files:
        if file.endswith(('.tsx', '.ts')):
            files_to_fix.append(os.path.join(root, file))

for filepath in files_to_fix:
    if os.path.exists(filepath):
        replace_in_file(filepath, replacements)

print('Links updated')
