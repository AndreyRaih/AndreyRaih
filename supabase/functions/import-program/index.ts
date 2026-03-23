import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ImportExercise {
  name: string;
  sets: number;
  rep_min: number;
  rep_max: number;
  rest_sec: number;
  superset_group?: string | null;
  notes?: string;
  technique?: Record<string, unknown>;
}

interface ImportDay {
  day_code: string;
  title: string;
  focus?: string;
  notes?: string;
  exercises: ImportExercise[];
}

interface ImportProgram {
  title: string;
  description?: string;
  days: ImportDay[];
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { user_id, program }: { user_id: string; program: ImportProgram } =
      await req.json();

    // Validate
    if (!program.title) {
      return new Response(JSON.stringify({ error: 'Missing title' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!Array.isArray(program.days) || program.days.length === 0) {
      return new Response(JSON.stringify({ error: 'Missing days' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    for (const day of program.days) {
      if (!day.day_code || !day.title) {
        return new Response(
          JSON.stringify({ error: `Day missing day_code or title` }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      if (!Array.isArray(day.exercises) || day.exercises.length === 0) {
        return new Response(
          JSON.stringify({ error: `Day ${day.day_code} has no exercises` }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      for (const ex of day.exercises) {
        if (!ex.name || ex.sets == null || ex.rep_min == null || ex.rep_max == null) {
          return new Response(
            JSON.stringify({
              error: 'Exercise missing required fields (name, sets, rep_min, rep_max)',
            }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
      }
    }

    // Deactivate existing programs
    await supabase
      .from('programs')
      .update({ is_active: false })
      .eq('user_id', user_id)
      .eq('is_active', true);

    // Create program
    const { data: programRow, error: programError } = await supabase
      .from('programs')
      .insert({
        user_id,
        title: program.title,
        description: program.description || '',
        source_json: program,
        is_active: true,
      })
      .select()
      .single();

    if (programError) throw programError;

    // Create days and exercises
    for (let dayIdx = 0; dayIdx < program.days.length; dayIdx++) {
      const day = program.days[dayIdx];

      const { data: dayRow, error: dayError } = await supabase
        .from('program_days')
        .insert({
          program_id: programRow.id,
          day_code: day.day_code,
          title: day.title,
          focus: day.focus || '',
          notes: day.notes || '',
          order_index: dayIdx,
        })
        .select()
        .single();

      if (dayError) throw dayError;

      const exerciseRows = day.exercises.map((ex, exIdx) => ({
        program_day_id: dayRow.id,
        name: ex.name,
        sets: ex.sets,
        rep_min: ex.rep_min,
        rep_max: ex.rep_max,
        rest_sec: ex.rest_sec || 60,
        superset_group: ex.superset_group || null,
        notes: ex.notes || '',
        technique: ex.technique || null,
        order_index: exIdx,
      }));

      const { error: exError } = await supabase
        .from('exercises')
        .insert(exerciseRows);

      if (exError) throw exError;
    }

    return new Response(
      JSON.stringify({ program: programRow }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
