# Torna a grade de latitude/longitude opcional (Filtros > Camadas do mapa), padrão desligada, em todos os atlas.
import re,sys
base="public/atlas-%s/"
for a in ["brasil","oriente-medio","russia","eua"]:
    p=base%a+"index.html"; h=open(p,encoding="utf8",newline="").read(); o=h
    if 'id="lGrat"' not in h:
        anc='<div class="ly"><label class="lyh"><input type="checkbox" id="lHub" checked>'
        assert h.count(anc)==1,(a,"anc")
        h=h.replace(anc,'<div class="ly"><label class="lyh" title="Linhas de latitude e longitude a cada 10°, no Mercator e no globo"><input type="checkbox" id="lGrat"><span class="lyk">#</span><span class="lyn">Linhas de latitude e longitude</span></label></div>\n    '+anc)
        assert h.count('"lNames",')>=1
        h=re.sub(r'(const UIK=\[[^\]]*?"lNames",)',r'\1"lGrat",',h,count=1)
        assert '"lGrat",' in h,(a,"uik")
        g='g.append("path").datum(d3.geoGraticule10())'
        if g in h: h=h.replace(g,'if($("#lGrat")&&$("#lGrat").checked)'+g)
        open(p,"w",encoding="utf8",newline="").write(h)
    p=base%a+"ml.js"; m=open(p,encoding="utf8",newline="").read()
    if '"lGrat"' not in m:
        k='names=g("lNames",true);'
        assert m.count(k)==1,(a,"ml")
        m=m.replace(k,k+'if(map.getLayer("grat"))map.setLayoutProperty("grat","visibility",g("lGrat",false)?"visible":"none");')
        open(p,"w",encoding="utf8",newline="").write(m)
    print(a,"ok")
