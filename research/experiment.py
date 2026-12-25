"""Cocoleaf v2. Run python experiment.py in this directory. No network access."""
import json, csv
from pathlib import Path
import numpy as np
import matplotlib as mpl
mpl.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
from matplotlib.colors import Normalize
from matplotlib.cm import ScalarMappable
mpl.rcParams.update({'font.size':8,'pdf.fonttype':42,'axes.spines.top':False,'axes.spines.right':False})
db=json.loads(Path('../study/dataset.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
rows=sorted((r for r in db['dien_tich'] if r[0]=='Năm 2026'), key=lambda r:r[2])
names=[r[2] for r in rows]
y=np.array([r[4] for r in rows],float)
assert len(set(names))==len(rows)==124 and set(names)==set(db['wards'])
rings=[db['wards'][w] for w in names]
def midpoint(polys):
 points=np.vstack(polys)
 return (points.min(0)+points.max(0))/2
ll=np.array(list(map(midpoint,rings)))
X=(ll-[106,10])*[111.32*np.cos(np.deg2rad(10)),111.32]
def split(x):
 groups=np.zeros(len(y),int)
 for i,a in enumerate(np.split(np.argsort(x[:,0],kind='stable'),2)):
  for j,b in enumerate(np.split(a[np.argsort(x[a,1],kind='stable')],2)):
   groups[b]=2*i+j
 return groups
fold=split(X)
def kernel(a,b,h):
 return np.exp(-np.sum((a[:,None]-b)**2,axis=-1)/(2*h*h))
def estimate(groups,h):
 pred=np.empty((len(y),4))
 for f in range(4):
  te=groups==f
  a,b=X[~te],X[te]
  v=y[~te]
  m=v.mean()
  k=kernel(b,a,h)
  beta=np.linalg.solve(kernel(a,a,h)+.1*np.eye(len(a)),v-m)
  linear=m+(b-a.mean(0))@np.linalg.lstsq(a-a.mean(0),v-m,rcond=None)[0]
  pred[te]=np.stack([np.full(te.sum(),m),linear,v[k.argmax(1)],m+k@beta],axis=1)
 return pred.clip(0,100)
pred=estimate(fold,15)
z=pred[:,-1]
def stats(p):return np.array([np.abs(p-y).mean(),np.mean((p-y)**2)**.5])
print('bounds',ll.min(0),ll.max(0),'mean',y.mean(),'total',sum(r[5] for r in rows))
for label,p in zip(['mean','linear','NN','RBF'],pred.T):print(label,stats(p))
print('blocks',[(f,np.abs(pred[fold==f]-y[fold==f,None]).mean(0)) for f in range(4)])
print('bandwidth',[(h,stats(estimate(fold,h)[:,-1])) for h in [8,15,30]])
print('swap',stats(estimate(split(X[:,::-1]),15)[:,-1]))
with open('heldout.csv','w',encoding='utf8',newline='') as out:
 w=csv.writer(out)
 w.writerow(['unit','lon','lat','block','cover_pct','mean','linear','nearest','rbf'])
 for n,p,f,c,r in zip(names,ll,fold,y,pred):w.writerow([n,*p,int(f),c,*r.round(6)])
def simulate(s):
 # One common set of random draws for the three scenarios.
 rng=np.random.default_rng(20261225)
 shape=(200,len(y),20)
 label=rng.random(shape)<(1/(1+np.exp(-s*(y[None,:,None]-20)/20)))
 x=.6*(2*label-1)+rng.standard_normal(shape)
 results=[]
 for prior in [np.zeros(len(y)),.8*(z-20)/20,s*(y-20)/20]:
  score=1.2*x+prior[None,:,None]
  loss=(np.logaddexp(0,score)-label*score).mean((1,2))
  acc=((score>=0)==label).mean((1,2))
  results.append([loss,acc])
 return np.array(results)
scenarios=[.8,0,-.8]
res=np.array([simulate(s) for s in scenarios])
for s,v in zip(scenarios,res):
 print(s,v.mean(-1),'delta',np.quantile(v[1,0]-v[0,0],[.025,.5,.975]))
fig,ax=plt.subplots(1,3,figsize=(7.1,2.28),layout='constrained')
for a,title,vals in zip(ax,['(a) Spatial folds','(b) Reported cover','(c) Held-out estimate'],[fold,y,z]):
 for ps,v in zip(rings,vals):
  color=['#183d59','#ecac45','#65b3af','#8254a4'][v] if vals is fold else plt.cm.YlGn(v/80)
  for ring in ps:a.add_patch(Polygon(ring,facecolor=color,edgecolor='#405155',lw=.2))
 if vals is fold:
  for f in range(4):a.text(*ll[fold==f].mean(0),str(f+1),color='white',weight='bold',ha='center',bbox=dict(facecolor='#1a3437',boxstyle='circle',lw=0))
 a.autoscale();a.set_aspect(1/np.cos(np.deg2rad(10)));a.set_title(title,fontsize=9)
 a.set_xticks([105.9,106.3,106.7]);a.set_yticks([9.7,10,10.3] if vals is fold else [])
 a.tick_params(labelsize=7);a.set_xlabel('Longitude (°E)')
ax[0].set_ylabel('Latitude (°N)')
fig.colorbar(ScalarMappable(norm=Normalize(0,80),cmap='YlGn'),ax=ax[1:],shrink=.73,label='Cover (%)')
def save(fig,name):
 for ext in ['pdf','png']:fig.savefig(name+'.'+ext,dpi=210,bbox_inches='tight',pad_inches=.035)
 plt.close(fig)
save(fig,'area')
fig,axes=plt.subplots(1,2,figsize=(7.05,2.28),layout='constrained')
for i in range(4):
 m=fold==i
 axes[0].scatter(y[m],z[m],s=12,alpha=.8,label='Fold '+str(i+1),c=['#183d59','#ce8714','#16857d','#8254a4'][i])
axes[0].plot([0,80],[0,80],color='gray',ls=':',lw=1)
axes[0].set(xlabel='Reported cover (%)',ylabel='Estimated cover (%)',title='(a) Spatial holdout')
axes[0].legend(fontsize=6,ncol=2)
ax=axes[1]
for i,(lab,color) in enumerate(zip(['Image proxy','Fused','Oracle'],['#486580','#098264','#dba144'])):
 vals=res[:,i,0].mean(-1)
 ax.bar(np.arange(3)+(i-1)*.24,vals,.23,color=color,label=lab)
ax.set_xticks(range(3),['Aligned','Null','Reversed'])
ax.set(ylabel='Log loss (nats)',ylim=(0,.92),title='(b) Synthetic labels')
ax.legend(ncol=3,fontsize=6.4,loc='upper left');ax.set_xlabel('Simulated association')
save(fig,'diagnostics')
# Separate paths for observed context, synthetic inputs and the browser demonstration.
from matplotlib.patches import FancyBboxPatch
fig,ax=plt.subplots(figsize=(3.4,2.32))
fig.subplots_adjust(0,0,1,1)
ax.set(xlim=(0,10),ylim=(0,10));ax.axis('off')
def box(x,y,w,text,color):
 ax.add_patch(FancyBboxPatch((x,y),w,1.52,boxstyle='round,pad=.06,rounding_size=.14',fc=color,ec='#245052',lw=.65))
 ax.text(x+w/2,y+.76,text,ha='center',va='center',fontsize=7.5)
def arrow(a,b):
 ax.annotate('',b,a,arrowprops=dict(arrowstyle='-|>',lw=.85,color='#163f47'))
box(.12,8.27,4.36,'Training polygons\n+ cover values','#daeede')
box(5.52,8.27,4.36,'Query polygon\ncoordinates only','#daeede')
box(.12,5.5,4.36,'Spatial encoder\nRBF features → z','#bfe6d7')
box(5.52,5.5,4.36,'Synthetic visual cue\nlog likelihood ratio','#dee9f6')
box(2.18,2.83,5.64,'Fusion with weight λ\nclass probability','#fce9c7')
box(.12,.13,4.36,'Held-out cover\nMAE and RMSE','#f4f3ee')
box(5.52,.13,4.36,'Synthetic label\nlog loss and accuracy','#f4f3ee')
for start,end in [((2.3,8.25),(2.3,7.08)),((6.5,8.25),(3.6,7.08)),((2.9,5.46),(3.7,4.4)),((7.6,5.46),(6.6,4.4)),((1.2,5.46),(1.2,1.73)),((6.6,2.78),(7.4,1.73))]:arrow(start,end)
save(fig,'architecture')
