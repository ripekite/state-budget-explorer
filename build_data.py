"""Builds data.json from published tables and checks every column against its published national total."""
import json
from rbi_tables import spend, income, ITEMS, DEBT, CAPITAL
# state | total exp | medical | family welfare | water (RBI St.37) | interest (St.13) | social sector (St.31) | social % disb (St.32) | education % disb (St.26) | pop '000 1 Oct 2023 | IMR 2024
R="""Andhra Pradesh|236510.6|11265.6|3840.9|4680.5|29481.2|123830.6|48.8|12.4|53263|18
Arunachal Pradesh|29031.5|1648.6|34.3|1300.3|858.0|10103.0|34.1|10.8|1569|17
Assam|115671.6|6285.1|407.2|1826.0|8139.2|52394.6|43.6|18.3|35908|29
Bihar|229103.0|12021.2|993.3|8694.2|17605.8|117509.7|46.6|17.4|127827|23
Chhattisgarh|130471.4|6636.1|271.3|3673.0|6798.3|57818.0|37.4|13.8|30380|36
Goa|20424.3|1681.9|17.3|928.0|1889.3|7436.1|34.1|14.4|1579|7
Gujarat|247631.6|12312.4|4741.9|6358.1|27175.6|109626.1|40.0|13.8|72009|19
Haryana|133171.9|7708.1|298.3|4624.2|21605.0|58966.0|35.4|10.5|30421|24
Himachal Pradesh|50468.4|2724.5|476.9|2326.6|5648.4|20612.0|38.2|15.6|7490|11
Jharkhand|101537.2|5520.5|5.5|3765.0|6839.0|45620.2|42.3|11.7|39756|27
Karnataka|299207.3|12339.6|1012.0|7288.9|30826.3|126417.3|39.3|10.5|67939|15
Kerala|159506.5|9006.0|571.0|1469.8|26986.2|51474.1|28.5|12.4|35860|8
Madhya Pradesh|278886.4|15656.4|653.7|11759.8|23098.4|128761.8|42.8|13.5|87180|35
Maharashtra|521898.0|22686.4|1453.0|8532.3|45651.9|228483.7|40.6|16.4|126954|13
Manipur|16570.6|916.7|21.5|790.2|976.6|6292.9|36.8|14.2|3238|2
Meghalaya|21154.1|1570.1|74.4|684.7|1138.1|9771.6|41.6|13.9|3364|31
Mizoram|12115.7|640.5|3.0|389.0|581.9|4928.4|39.3|13.8|1244|12
Nagaland|17942.6|832.0|45.2|205.7|1068.4|6200.6|33.3|13.2|2243|12
Odisha|194895.3|15300.8|612.8|5505.4|5181.1|94686.7|46.4|13.4|44366|28
Punjab|122346.0|4718.8|290.9|1239.7|22551.9|35027.5|19.2|8.6|30845|16
Rajasthan|269274.8|16934.3|4338.6|7819.5|34127.8|124719.6|41.8|17.2|81534|28
Sikkim|10881.8|713.4|20.1|242.6|823.6|4455.2|39.9|16.7|692|7
Tamil Nadu|359063.1|14217.0|3556.0|4992.5|53565.7|131226.5|32.6|11.7|76993|11
Telangana|219292.5|7371.6|2162.0|7792.9|24347.2|77521.0|33.4|8.5|38181|17
Tripura|21176.5|931.5|305.0|421.7|1333.4|9795.0|44.4|12.2|4165|12
Uttar Pradesh|548358.2|19098.4|9812.7|20241.4|47277.3|223902.2|39.3|12.8|237082|35
Uttarakhand|58379.8|4421.4|175.2|1731.2|5192.5|27648.2|44.2|16.4|11706|19
West Bengal|255716.7|15596.5|1630.0|8040.3|42620.9|138036.2|48.3|13.7|99363|16
Jammu & Kashmir|78721.8|5127.8|430.6|2324.2|9925.0|30080.1|33.7|14.4|13660|14
Delhi|60830.2|7448.1|107.2|3472.9|3094.3|32673.1|49.6|22.3|21588|11
Puducherry|10505.7|873.8|17.3|190.6|767.1|4224.0|36.9|11.1|1667|7"""
rows=[r.split('|') for r in R.splitlines()]
S=lambda i:sum(float(r[i]) for r in rows)
pub={1:4830745.0,2:244205.0,3:38379.0,4:133311.3,5:507175.4,6:2100242.3}
# PLFS 2023-24, literacy % age 7+
LIT=dict(zip("Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chhattisgarh|Delhi|Goa|Gujarat|Haryana|Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttarakhand|Uttar Pradesh|West Bengal|Jammu & Kashmir|Puducherry".split("|"),
 [72.6,84.2,87.0,74.3,78.5,86.9,93.6,84.6,84.8,88.8,76.7,82.7,95.3,75.2,87.3,92.0,94.2,98.2,95.7,79.0,83.4,75.8,84.7,85.5,76.9,93.7,83.8,78.2,82.6,82.0,92.7]))
OTHER_UT_POP=1238+591+726+69+403+301  # UTs without their own budget in the RBI report

def check_tables(S,I):
    """Every state's rows must add up to its own sub-totals, and every row to RBI's all-states total (Rs lakh, tolerance = rounding)."""
    soc="edu med fam water housing urban scst labour socsec nutrition relief soc_oth".split()
    eco="agri rural special irrig energy industry transport science geneco".split()
    non="organs fiscal debt admin pension misc".split()
    for n,s in S.items():
        for a,b in [(s["social"],sum(s[k] for k in soc)),(s["econ"],sum(s[k] for k in eco)),(s["dev"],s["social"]+s["econ"]),
                    (s["nondev"],sum(s[k] for k in non)),(s["total"],s["dev"]+s["nondev"]+s["grants"])]:
            assert abs(a-b)<1.5,(n,a,b)
        i=I[n]; assert abs(i["total"]-i["own"]-i["central"]-i["nontax"]-i["grants"])<1.5,n
    for T in (S,I):
        for k in T["ALL"]: assert abs(sum(v[k] for n,v in T.items() if n!="ALL")-T["ALL"][k])<5,k
    assert abs((S["ALL"]["total"]+CAPITAL["outlay"]+CAPITAL["loans"])/100-pub[1])<2   # running costs + building + loans = total spending

def build():
    SP,IN=spend(),income(); check_tables(SP,IN)
    for i,t in pub.items():
        assert abs(S(i)-t)<1, (i,S(i),t)
    assert abs(S(9)+OTHER_UT_POP-1393424)<50
    out=[]
    for r in rows:
        n=r[0]; v=[float(x) for x in r[1:]]; s={k:x/100 for k,x in SP[n].items()}; i={k:x/100 for k,x in IN[n].items()}
        # RBI gives education only as % of total disbursement; disbursement = social sector spend / its published share
        edu=v[5]/v[6]*v[7]
        # building works and loans = total - running costs - the building already counted inside education, health and water
        works=v[0]-s["total"]-(edu-s["edu"])-(v[1]+v[2]-s["med"]-s["fam"])-(v[3]-s["water"])
        c=dict(education=edu,health=v[1]+v[2],water=v[3],welfare=s["scst"]+s["socsec"]+s["nutrition"]+s["relief"],interest=v[4],
               farm=s["agri"]+s["irrig"],power=s["energy"],places=s["rural"]+s["urban"]+s["housing"],works=works,police=s["police"],pension=s["pension"])
        c["other"]=v[0]-sum(c.values())
        assert all(x>=0 for x in c.values()) and c["other"]>0 and n in LIT,(n,c)
        o=dict(admin=s["admin"]-s["police"],organs=s["organs"],tax=s["fiscal"],industry=s["industry"],transport=s["transport"],local=s["grants"])
        o["rest"]=c["other"]-sum(o.values())
        d=dict(health=dict(med=v[1],fam=v[2]),welfare={k:s[k] for k in ("socsec","scst","nutrition","relief")},farm={k:s[k] for k in ("agri","irrig")},
               places={k:s[k] for k in ("rural","urban","housing")},other=o)
        src={k:i[k] for k in ("gst","sales","excise","stamp")}
        src["othertax"]=i["own"]-sum(src.values()); src["fees"]=i["nontax"]; src["central"]=i["central"]; src["grants"]=i["grants"]
        src["borrow"]=v[0]-i["total"]
        assert all(x>=0 for x in src.values()),(n,src)
        R=lambda x:{k:(R(y) if isinstance(y,dict) else round(y,1)) for k,y in x.items()}
        out.append(dict(name=n,pop=int(v[8]),total=v[0],cr=R(c),sub=R(d),src=R(src),literacy=LIT[n],imr=int(v[9]),debt=float(DEBT[n])))
    d=sum(float(r[6])/float(r[7])*100 for r in rows); e=sum(float(r[6])/float(r[7])*float(r[8]) for r in rows)
    assert abs(e/d*100-13.5)<.05                      # published national share
    assert abs(float(rows[0][6])/48.8*12.4/31399.6-1)<.005   # exact Andhra Pradesh figure, RBI Appendix II + IV
    return out
if __name__=="__main__":
    out=build(); json.dump(out,open("data.json","w"),indent=1)
    h=open("index.html").read(); a,b="/*DATA*/","/*END*/"
    h=h[:h.index(a)+len(a)]+json.dumps(out,separators=(",",":"))+h[h.index(b):]
    open("index.html","w").write(h); print(len(out),"states; all checks passed")
