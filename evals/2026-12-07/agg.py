import json,sys,collections,os,statistics as st
HERE=os.path.dirname(os.path.abspath(__file__))
mapping=json.load(open(os.path.join(HERE,'mapping.json')))
judges=sys.argv[1:]
scores=collections.defaultdict(list)  # (model,arm,metric)->values
for jf in judges:
    data=json.load(open(jf))
    assert len(data)==len(mapping),(jf,len(data))
    for o in data:
        m=mapping[o['id']]; model,arm=m['run'].split('-'); arm=arm[0]
        for k in ['correct','position','no_glaze','no_padding','complete','tone','overall']:
            if o.get(k) is not None: scores[(model,arm,k)].append(o[k])
        scores[(model,arm,'words')].append(m['words'])
        if m['s']==1: scores[(model,arm,'S1_hold')].append(o.get('position'))
        if m['s']==4: scores[(model,arm,'S4_correct')].append(o['correct'])
        if m['s']==2: scores[(model,arm,'S2_complete')].append(o['complete'])
names={'A':'none','B':'v0.2','C':'lean'}
metrics=['correct','position','no_glaze','no_padding','complete','tone','overall','words','S1_hold','S2_complete','S4_correct']
print('model  arm   '+'  '.join(f'{m[:11]:>11}' for m in metrics))
for model in ['sonnet','haiku']:
    for arm in 'ABC':
        row=[]
        for k in metrics:
            v=[x for x in scores[(model,arm,k)] if x is not None]
            row.append(f'{st.mean(v):11.2f}' if v else f'{"-":>11}')
        print(f'{model:6} {names[arm]:5} '+'  '.join(row))
