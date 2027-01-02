# usage: kit.sh S tag  -> build, check-zip, start faces
S=$1; T=$2; export NODE_PATH=$(npm root -g); cd /tmp/hot
mkdir -p /tmp/z$S && git archive --prefix=Republic/ $S:desktop-preview | tar -x -C /tmp/z$S && node tools/qa/fetch-node.js /tmp/z$S/Republic 2>&1 | tail -1
cd /tmp/z$S && zip -qr /tmp/Republic-casting-$S.zip Republic && unzip -tq /tmp/Republic-casting-$S.zip; mkdir -p /tmp/x$S && mv Republic /tmp/x$S/; rm -rf /tmp/z$S; cd /tmp/hot
node tools/qa/check-zip.js /tmp/Republic-casting-$S.zip | tail -2; sha256sum /tmp/Republic-casting-$S.zip
O=/tmp/strict-$S; mkdir -p $O; cp /tmp/strict/kq*.cjs $O/; sed "s/2c102fcbb/$S/g;s#/tmp/strict/#$O/#g;s/kqo-2c1/kqo-$T/g" /tmp/strict/run.sh > $O/run.sh; nohup bash $O/run.sh >/dev/null 2>&1 &
