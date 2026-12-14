/* Public API of the C simulation core (c/game.c), as seen from the SDL2 front end.
 *
 * game.c is linked as a separate object and only these functions are visible, which is the same boundary the
 * WebAssembly build exposes to js/game_wasm.js. The front end never reads simulation internals: it calls
 * g_snapshot() once per frame and reads the flat float arrays below.
 */
#ifndef SIM_H
#define SIM_H

#include <stdint.h>

void g_init(uint32_t seed, int diff, int aiMask);   /* diff 0..2, aiMask bit i = team i is AI controlled */
void g_set_map(int m);   /* 0 lake, 1 plains, 2 river, 3 ponds, 4 forest - applies to the next g_init */
void g_update(double dt);

/* orders operate on the unit ids previously written into g_idbuf() */
int *g_idbuf(void);
int g_idbuf_len(void);
void g_order_move(int n, double x, double y, int attackMove);
void g_order_stop(int n);
void g_order_cast(int n, double x, double y);   /* wizards: Fireball at a point */
void g_order_attack(int n, int target);
void g_order_build(int n, int bid);
void g_order_gather(int n, int target);

int g_place(int team, int type, int x, int y, int n);      /* new building id, or a negative error code */
int g_can_place(int type, int x, int y, int margin);
int g_queue_unit(int bid, int type);                         /* 0 or an error code (see ERR_* below) */
int g_queue_tech(int bid, int tech);
void g_cancel_queue(int bid, int i);
int g_tech_pending(int team, int tech);
void g_set_rally(int bid, double x, double y, int target);
int g_winner(void);

void g_snapshot(void);
int *g_snap_counts(void);      /* units, buildings, nodes, projectiles, effects, events */
float *g_snap_units(void);
float *g_snap_blds(void);
float *g_snap_nodes(void);
float *g_snap_projs(void);
float *g_snap_effs(void);
float *g_snap_events(void);
float *g_snap_teams(void);
uint8_t *g_terrain(void);
void g_set_faction(int team, int f); int g_get_faction(int team);   /* 0 classic, 1 Ironwood Rangers, 2 Sunhold Legion; applies to the next g_init */
int g_debug_spawn(int team, int type, double x, double y);   /* test hook: free unit at (x, y), returns its id */
void g_set_ai_fair(int v);       /* -1 (default): the AI obeys fog of war exactly when fog is on; 0/1 forces it off/on (bots, tests) */
void g_set_fog(int on);      /* 1 = fog of war for team 0 (applies to the next g_init; the snapshot then omits what team 0 cannot see) */
uint8_t *g_fog(void);
int *g_stats(void);          /* [team][g_stat_count()]: trained, kills, lost, bkills, blost, built, food, wood, gold, stone */
int g_stat_count(void);
int g_save_size(void);       /* save / load of the whole game: g_save() returns g_save_size() bytes; write a save into g_load_buf() and call g_load(len) */
uint8_t *g_save(void);
uint8_t *g_load_buf(void);
int g_load(int len);         /* 1 = restored, 0 = not a compatible save (game untouched) */
int g_get_map(void); int g_get_diff(void); int g_get_fog(void);        /* per tile: 0 unexplored, 1 explored, 2 in sight (all 2 when fog is off) */
uint8_t *g_lake(void);
uint8_t *g_shade(void);
int g_layout(int which);

/* snapshot layout; checked against g_layout() at start-up */
#define U_STRIDE 23
#define B_STRIDE 34
#define N_STRIDE 6
#define P_STRIDE 8
#define E_STRIDE 9
#define EV_STRIDE 6
#define T_STRIDE 12

/* capacity limits of the core (c/game.c) */
#define SIM_MAXU 640
#define SIM_MAXB 256
#define SIM_MAXN 1300
#define SIM_MAXP 256
#define SIM_MAXE 640
#define SIM_MAXEV 96
#define SIM_MAXID 65536

enum { ST_IDLE = 0, ST_MOVE, ST_ATTACKMOVE, ST_ATTACK, ST_GATHER, ST_BUILD, ST_CAST };
#define FIREBALL_RANGE 9.0f          /* keep in step with c/game.c */
#define FIREBALL_RADIUS 2.6f
#define FIREBALL_CD 22.0f
enum { SUBST_NONE = 0, SUBST_TORES, SUBST_WORK, SUBST_TODROP };
enum { TILE_GRASS = 0, TILE_WATER = 1, TILE_SAND = 2, TILE_CLIFF = 3, TILE_HILL = 4, TILE_MARSH = 5 };
enum { RES_FOOD = 0, RES_WOOD, RES_GOLD, RES_STONE };
enum { EVT_ALERT = 1, EVT_BUILT, EVT_DESTROYED, EVT_TECH, EVT_MARCH, EVT_SPELL, EVT_PROMOTE };

#endif
