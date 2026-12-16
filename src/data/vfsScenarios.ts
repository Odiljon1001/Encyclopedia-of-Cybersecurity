import { dir, file } from '@/lib/vfs';
import type { VfsNode } from '@/lib/vfs';

export interface VfsTask {
  readonly q: string;
  /** Qisqa to‘g‘ri javob (talaba kiritgan matn shuni o‘z ichiga olsa qabul qilinadi) */
  readonly a: string;
  readonly hint: string;
}

export interface VfsScenario {
  readonly hostname: string;
  readonly user: string;
  readonly cwd: string;
  readonly tips: readonly string[];
  readonly tasks: readonly VfsTask[];
  readonly root: VfsNode;
}

type RawNode = { kind: 'file'; content: string } | { kind: 'dir'; children: Record<string, RawNode> };
const build = (n: RawNode): VfsNode => (n.kind === 'file' ? file(n.content) : dir(Object.fromEntries(Object.entries(n.children).map(([k, v]) => [k, build(v)]))));

// Barcha IP/MAC/kalitlar o‘ylab topilgan (hujjat uchun ajratilgan diapazonlar, AWS hujjatidagi namunaviy kalit). Haqiqiy shaxs yoki tizim emas.
const RAW: Record<string, Omit<VfsScenario, 'root'> & { root: RawNode }> = {
 "S01": {
  "hostname": "portal-web",
  "user": "analyst",
  "cwd": "/var/log/nginx",
  "tips": [
   "ls -l",
   "cat /var/log/app/db-error.log",
   "grep -i union access.log | wc -l"
  ],
  "tasks": [
   {
    "q": "Qaysi IP-manzil «UNION» so‘rovlarini yubormoqda?",
    "a": "203.0.113.45",
    "hint": "grep -i union access.log | cut -d \" \" -f 1 | sort | uniq -c"
   },
   {
    "q": "Nechta so‘rovga server 200 dan boshqa javob qaytargan?",
    "a": "2",
    "hint": "grep -v \" 200 \" access.log | wc -l"
   },
   {
    "q": "Ma’lumotlar bazasi xatolari logida nechta yozuv bor?",
    "a": "3",
    "hint": "wc -l /var/log/app/db-error.log"
   }
  ],
  "root": {
   "kind": "dir",
   "children": {
    "var": {
     "kind": "dir",
     "children": {
      "log": {
       "kind": "dir",
       "children": {
        "nginx": {
         "kind": "dir",
         "children": {
          "access.log": {
           "kind": "file",
           "content": "198.51.100.31 - - [02/Dec/2026:09:00:25 +0500] \"GET /courses HTTP/1.1\" 200 1091\n198.51.100.23 - - [02/Dec/2026:09:00:34 +0500] \"GET /login HTTP/1.1\" 200 1250\n198.51.100.12 - - [02/Dec/2026:09:01:11 +0500] \"GET /schedule HTTP/1.1\" 200 1708\n198.51.100.12 - - [02/Dec/2026:09:01:43 +0500] \"GET /grades HTTP/1.1\" 200 4243\n198.51.100.12 - - [02/Dec/2026:09:01:53 +0500] \"GET /grades HTTP/1.1\" 200 2328\n198.51.100.44 - - [02/Dec/2026:09:02:12 +0500] \"GET / HTTP/1.1\" 200 6799\n198.51.100.12 - - [02/Dec/2026:09:02:20 +0500] \"GET /schedule HTTP/1.1\" 200 2481\n198.51.100.18 - - [02/Dec/2026:09:02:43 +0500] \"GET /grades HTTP/1.1\" 200 2229\n198.51.100.12 - - [02/Dec/2026:09:03:07 +0500] \"GET /courses HTTP/1.1\" 200 3378\n198.51.100.44 - - [02/Dec/2026:09:03:35 +0500] \"GET /login HTTP/1.1\" 200 1328\n198.51.100.31 - - [02/Dec/2026:09:03:43 +0500] \"GET /schedule HTTP/1.1\" 200 7305\n198.51.100.44 - - [02/Dec/2026:09:04:08 +0500] \"GET /news HTTP/1.1\" 200 7724\n198.51.100.18 - - [02/Dec/2026:09:04:36 +0500] \"GET /students?id=128 HTTP/1.1\" 200 4299\n198.51.100.31 - - [02/Dec/2026:09:04:46 +0500] \"GET /students?id=269 HTTP/1.1\" 200 5927\n198.51.100.12 - - [02/Dec/2026:09:05:19 +0500] \"GET /students?id=38 HTTP/1.1\" 200 8687\n198.51.100.23 - - [02/Dec/2026:09:05:50 +0500] \"GET /courses HTTP/1.1\" 200 2790\n198.51.100.12 - - [02/Dec/2026:09:06:26 +0500] \"GET /grades HTTP/1.1\" 200 1571\n203.0.113.45 - - [02/Dec/2026:09:16:43 +0500] \"GET /students?id=1 UNION SELECT username,password FROM users-- HTTP/1.1\" 200 1040\n203.0.113.45 - - [02/Dec/2026:09:16:55 +0500] \"GET /students?id=1;DROP TABLE logs-- HTTP/1.1\" 500 3305\n198.51.100.23 - - [02/Dec/2026:09:07:06 +0500] \"GET /static/app.css HTTP/1.1\" 200 6037\n198.51.100.12 - - [02/Dec/2026:09:07:42 +0500] \"GET /news HTTP/1.1\" 200 1833\n198.51.100.57 - - [02/Dec/2026:09:08:04 +0500] \"GET /news HTTP/1.1\" 200 1364\n198.51.100.57 - - [02/Dec/2026:09:08:12 +0500] \"GET /students?id=296 HTTP/1.1\" 200 7601\n198.51.100.57 - - [02/Dec/2026:09:08:35 +0500] \"GET /grades HTTP/1.1\" 200 5985\n198.51.100.23 - - [02/Dec/2026:09:08:41 +0500] \"GET /news HTTP/1.1\" 200 3053\n198.51.100.12 - - [02/Dec/2026:09:08:53 +0500] \"GET /news HTTP/1.1\" 200 3875\n203.0.113.45 - - [02/Dec/2026:09:16:49 +0500] \"GET /students?id=1 UNION SELECT card_no,cvv FROM payments-- HTTP/1.1\" 500 3026\n198.51.100.57 - - [02/Dec/2026:09:09:16 +0500] \"GET /courses HTTP/1.1\" 200 4356\n203.0.113.45 - - [02/Dec/2026:09:16:40 +0500] \"GET /students?id=1' OR '1'='1 HTTP/1.1\" 200 2314\n198.51.100.31 - - [02/Dec/2026:09:09:46 +0500] \"GET /grades HTTP/1.1\" 200 1620\n198.51.100.31 - - [02/Dec/2026:09:10:01 +0500] \"GET /news HTTP/1.1\" 200 4852\n198.51.100.44 - - [02/Dec/2026:09:10:14 +0500] \"GET /grades HTTP/1.1\" 200 4861\n198.51.100.57 - - [02/Dec/2026:09:10:45 +0500] \"GET /static/app.css HTTP/1.1\" 200 6533\n198.51.100.12 - - [02/Dec/2026:09:11:04 +0500] \"GET /courses HTTP/1.1\" 200 3187\n198.51.100.57 - - [02/Dec/2026:09:11:18 +0500] \"GET /schedule HTTP/1.1\" 200 4122\n203.0.113.45 - - [02/Dec/2026:09:16:37 +0500] \"GET /students?id=1%27%20OR%20%271%27=%271 HTTP/1.1\" 200 2160\n198.51.100.44 - - [02/Dec/2026:09:11:23 +0500] \"GET /news HTTP/1.1\" 200 3287\n198.51.100.18 - - [02/Dec/2026:09:11:44 +0500] \"GET /students?id=3 HTTP/1.1\" 200 7164\n198.51.100.44 - - [02/Dec/2026:09:12:23 +0500] \"GET /static/app.css HTTP/1.1\" 200 5520\n198.51.100.31 - - [02/Dec/2026:09:12:36 +0500] \"GET / HTTP/1.1\" 200 6728\n198.51.100.31 - - [02/Dec/2026:09:13:06 +0500] \"GET /grades HTTP/1.1\" 200 1996\n198.51.100.12 - - [02/Dec/2026:09:13:41 +0500] \"GET /grades HTTP/1.1\" 200 3422\n198.51.100.31 - - [02/Dec/2026:09:13:50 +0500] \"GET /schedule HTTP/1.1\" 200 2959\n198.51.100.44 - - [02/Dec/2026:09:14:02 +0500] \"GET /static/app.css HTTP/1.1\" 200 1161\n198.51.100.44 - - [02/Dec/2026:09:14:13 +0500] \"GET / HTTP/1.1\" 200 2778\n198.51.100.23 - - [02/Dec/2026:09:14:52 +0500] \"GET /login HTTP/1.1\" 200 717\n198.51.100.44 - - [02/Dec/2026:09:15:01 +0500] \"GET /schedule HTTP/1.1\" 200 6464\n198.51.100.44 - - [02/Dec/2026:09:15:15 +0500] \"GET /students?id=178 HTTP/1.1\" 200 6266\n198.51.100.12 - - [02/Dec/2026:09:15:50 +0500] \"GET /login HTTP/1.1\" 200 8296\n198.51.100.31 - - [02/Dec/2026:09:16:24 +0500] \"GET /news HTTP/1.1\" 200 5409\n198.51.100.12 - - [02/Dec/2026:09:16:34 +0500] \"GET /courses HTTP/1.1\" 200 5913\n203.0.113.45 - - [02/Dec/2026:09:16:46 +0500] \"GET /students?id=1 UNION SELECT 1,table_name FROM information_schema.tables-- HTTP/1.1\" 200 1681\n203.0.113.45 - - [02/Dec/2026:09:16:52 +0500] \"GET /students?id=99999 AND SLEEP(5) HTTP/1.1\" 200 3944"
          }
         }
        },
        "app": {
         "kind": "dir",
         "children": {
          "db-error.log": {
           "kind": "file",
           "content": "2026-12-02 09:20:33 ERROR SQLSTATE[42000]: Syntax error near \"' OR '1'='1\"\n2026-12-02 09:21:19 ERROR SQLSTATE[42000]: Syntax error near \"UNION SELECT card_no\"\n2026-12-02 09:22:41 ERROR SQLSTATE[42000]: Syntax error near \"DROP TABLE logs--\""
          }
         }
        }
       }
      }
     }
    },
    "home": {
     "kind": "dir",
     "children": {
      "analyst": {
       "kind": "dir",
       "children": {
        "README.txt": {
         "kind": "file",
         "content": "Hodisa: talabalar portalida g‘alati so‘rovlar. Loglarni tekshiring."
        }
       }
      }
     }
    }
   }
  }
 },
 "S02": {
  "hostname": "ws-nodira",
  "user": "analyst",
  "cwd": "/home/nodira",
  "tips": [
   "ls -la Documents",
   "cat Documents/README_RESTORE.txt",
   "grep invoice /var/log/syslog"
  ],
  "tasks": [
   {
    "q": "Qaysi jarayon fayllarni shifrlagan?",
    "a": "invoice_2026.exe",
    "hint": "grep renamed /var/log/syslog | head -n 1"
   },
   {
    "q": "Nechta fayl «.locked» bilan tugaydi?",
    "a": "3",
    "hint": "ls Documents | grep -c locked"
   },
   {
    "q": "Jarayon qaysi foydalanuvchi nomidan ishga tushgan?",
    "a": "nodira",
    "hint": "grep started /var/log/syslog"
   }
  ],
  "root": {
   "kind": "dir",
   "children": {
    "var": {
     "kind": "dir",
     "children": {
      "log": {
       "kind": "dir",
       "children": {
        "syslog": {
         "kind": "file",
         "content": "Dec  2 10:02:11 ws-nodira outlook[2210]: attachment opened: invoice_2026.exe\nDec  2 10:02:13 ws-nodira invoice_2026.exe[4410]: started by user=nodira pid=4410\nDec  2 10:02:14 ws-nodira invoice_2026.exe[4410]: delete shadow copies requested\nDec  2 10:02:15 ws-nodira invoice_2026.exe[4410]: enumerating /home/nodira/Documents\nDec  2 10:02:19 ws-nodira invoice_2026.exe[4410]: renamed report.docx -> report.docx.locked\nDec  2 10:02:20 ws-nodira invoice_2026.exe[4410]: renamed budget.xlsx -> budget.xlsx.locked\nDec  2 10:02:21 ws-nodira invoice_2026.exe[4410]: renamed diplom.pdf -> diplom.pdf.locked\nDec  2 10:02:22 ws-nodira invoice_2026.exe[4410]: wrote README_RESTORE.txt\nDec  2 10:02:30 ws-nodira smbd[1180]: connection from 10.20.0.17 to share backup$"
        }
       }
      }
     }
    },
    "home": {
     "kind": "dir",
     "children": {
      "nodira": {
       "kind": "dir",
       "children": {
        "Documents": {
         "kind": "dir",
         "children": {
          "report.docx.locked": {
           "kind": "file",
           "content": "?"
          },
          "budget.xlsx.locked": {
           "kind": "file",
           "content": "?"
          },
          "diplom.pdf.locked": {
           "kind": "file",
           "content": "?"
          },
          "photo.jpg": {
           "kind": "file",
           "content": "(shifrlanmagan)"
          },
          "README_RESTORE.txt": {
           "kind": "file",
           "content": "Fayllaringiz shifrlandi. (Mashq uchun o‘ylab topilgan matn: haqiqiy to‘lov so‘rovi emas.) Pul to‘lamang, IT xavfsizlik xizmatiga xabar bering."
          }
         }
        }
       }
      }
     }
    }
   }
  }
 },
 "S06": {
  "hostname": "lab-sw",
  "user": "analyst",
  "cwd": "/var/log",
  "tips": [
   "cat /proc/net/arp",
   "grep flip arpwatch.log | wc -l"
  ],
  "tasks": [
   {
    "q": "Shlyuz (192.168.10.1) ning haqiqiy MAC-manzili qaysi?",
    "a": "00:1a:2b:3c:4d:5e",
    "hint": "Yozuvlarning qavs ichidagi eski MAC ga qarang: grep flip arpwatch.log"
   },
   {
    "q": "Hujumchining MAC-manzili qaysi? (ikki IP da bir xil ko‘rinadi)",
    "a": "de:ad:be:ef:00:66",
    "hint": "cat /proc/net/arp"
   },
   {
    "q": "«flip flop» ogohlantirishi necha marta qayd etilgan?",
    "a": "5",
    "hint": "grep -c flip arpwatch.log"
   }
  ],
  "root": {
   "kind": "dir",
   "children": {
    "var": {
     "kind": "dir",
     "children": {
      "log": {
       "kind": "dir",
       "children": {
        "arpwatch.log": {
         "kind": "file",
         "content": "Dec  2 09:14:02 gw arpwatch: flip flop 192.168.10.1 de:ad:be:ef:00:66 (00:1a:2b:3c:4d:5e)\nDec  2 09:14:09 gw arpwatch: flip flop 192.168.10.1 00:1a:2b:3c:4d:5e (de:ad:be:ef:00:66)\nDec  2 09:14:15 gw arpwatch: flip flop 192.168.10.1 de:ad:be:ef:00:66 (00:1a:2b:3c:4d:5e)\nDec  2 09:14:21 gw arpwatch: flip flop 192.168.10.1 00:1a:2b:3c:4d:5e (de:ad:be:ef:00:66)\nDec  2 09:14:30 gw arpwatch: flip flop 192.168.10.1 de:ad:be:ef:00:66 (00:1a:2b:3c:4d:5e)\nDec  2 09:15:44 gw arpwatch: new station 192.168.10.77 de:ad:be:ef:00:66"
        }
       }
      }
     }
    },
    "proc": {
     "kind": "dir",
     "children": {
      "net": {
       "kind": "dir",
       "children": {
        "arp": {
         "kind": "file",
         "content": "IP address       HW address         Device\n192.168.10.1     de:ad:be:ef:00:66  eth0\n192.168.10.20    aa:11:22:33:44:55  eth0\n192.168.10.77    de:ad:be:ef:00:66  eth0\n"
        }
       }
      }
     }
    },
    "home": {
     "kind": "dir",
     "children": {
      "analyst": {
       "kind": "dir",
       "children": {}
      }
     }
    }
   }
  }
 },
 "S07": {
  "hostname": "dev-repo",
  "user": "analyst",
  "cwd": "/srv/repo",
  "tips": [
   "ls -la",
   "cat git.log",
   "cat deploy.b64 | base64 -d"
  ],
  "tasks": [
   {
    "q": "Qaysi commit (hash) kalitni qo‘shgan?",
    "a": "c81d5aa",
    "hint": "grep config git.log"
   },
   {
    "q": "Kalit turi qaysi bulut xizmatiga tegishli? (kalit nomidan toping)",
    "a": "AWS",
    "hint": "cat config.env.bak"
   },
   {
    "q": "«deploy.b64» faylida qanday tavsiya yozilgan? (kalit so‘z: rotate)",
    "a": "rotate",
    "hint": "cat deploy.b64 | base64 -d"
   }
  ],
  "root": {
   "kind": "dir",
   "children": {
    "srv": {
     "kind": "dir",
     "children": {
      "repo": {
       "kind": "dir",
       "children": {
        "git.log": {
         "kind": "file",
         "content": "commit 9f3a1c2  Dilshod  2026-11-20  init project\ncommit 4be77d0  Dilshod  2026-11-24  add S3 upload feature\ncommit c81d5aa  Madina   2026-11-26  add config.env with credentials\ncommit 07ee9b4  Madina   2026-11-27  fix typo in README\ncommit a1f2d33  Dilshod  2026-11-30  remove config.env (still in history!)"
        },
        "config.env.bak": {
         "kind": "file",
         "content": "AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nAWS_SECRET_ACCESS_KEY=(mashq uchun yashirilgan)\nREGION=eu-central-1"
        },
        "deploy.b64": {
         "kind": "file",
         "content": "T2dvaGxhbnRpcmlzaDoga2FsaXQgR2l0SHViIHRhcml4aWRhIHFvbGRpLiBLYWxpdG5pIGRhcmhvbCBiZWtvciBxaWxpbmcgKHJvdGF0ZSkgdmEgeWFuZ2lzaW5pIHlhcmF0aW5nLg=="
        },
        "README.md": {
         "kind": "file",
         "content": "S3 ga fayl yuklash xizmati."
        }
       }
      }
     }
    }
   }
  }
 }
};

/** Hodisa ID (S01…) bo‘yicha virtual muhit. Hamma stsenariyda emas, faqat bir qismida bor. */
export const VFS_SCENARIOS: Readonly<Record<string, VfsScenario>> = Object.fromEntries(Object.entries(RAW).map(([id, s]) => [id, { ...s, root: build(s.root) }]));
