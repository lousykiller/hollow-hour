import numpy as np, glob
from scipy.spatial import cKDTree
b=np.load(sorted(glob.glob('/tmp/w/*-sculpt.npy'))[0])[:468]; b=b-[500,0]; m=cKDTree(b).query(b*[-1,1])[1]; print((m[m]==np.arange(468)).mean()); np.save('/tmp/w/mirror.npy',m)
