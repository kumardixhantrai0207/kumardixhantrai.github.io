/* Project diagrams. Award figures use the values listed in the portfolio, in thousands of dollars. */
(() => {
  'use strict';
  const awards = [
    {name: 'NSF', entries: [['LEAPS', 250], ['Mathematics', 275], ['Chemistry', 345], ['Geosciences', 191]]},
    {name: 'NIH', entries: [['Biology', 443, true], ['Computational biology', 295]]},
    {name: 'Arla Foods', entries: [['Industry award', 430, true]]}
  ];
  const aggregate = ({name, entries}) => [name, entries.reduce((sum, entry) => sum + entry[1], 0), entries.some(entry => entry[2])];
  const totals = awards.map(aggregate);
  const dollars = (k, lower) => '$' + (k >= 1000 ? (k / 1000) + 'M' : k + 'K') + (lower ? '+' : '');

  // The drawings illustrate the process and contain no student-level data.
  const icons = {
    outcomes: '<path d="M6 6v24h25M12 24v-7m7 7V9m7 15V13" />',
    journal: '<path d="M9 4h19v28H9zM6 10h5M6 18h5M6 26h5M16 11h7M16 17h7M16 23h4"/>',
    compare: '<circle cx="13" cy="18" r="10"/><circle cx="23" cy="18" r="10"/>',
    plan: '<rect x="7" y="6" width="22" height="26" rx="3"/><path d="M14 4h8v5h-8zM12 16l2 2 3-4m-5 10 2 2 3-4m4-6h3m-3 8h3"/>',
    deploy: '<rect x="3" y="5" width="30" height="21" rx="3"/><path d="M13 31h10m-5-5v5m0-10V10m-5 5 5-5 5 5"/>',
    reporting: '<rect x="4" y="4" width="28" height="28" rx="4"/><path d="M4 12h28M15 12v20M20 26v-5m6 5v-9"/>'
  };

  const views = {
    energy: {
      label:'Reporting efficiency',
      options:['Reporting time','Tracking errors'],
      display(i) {
        const change = [30,15][i];
        return heading(i ? 'Fewer tracking errors' : 'Less reporting time', change + '%') +
          bars([['Before',100],['After',100-change]],100,String) +
          note('Each index starts at 100. A drop to ' + (100-change) + ' means a ' + change + '% reduction.');
      }
    },
    funding: {
      label:'Awards by sponsor',
      options:['All', ...awards.map(group => group.name)],
      display(i) {
        const group = awards[i-1];
        const entries = group ? group.entries : totals;
        const count = group ? entries.length : awards.reduce((n,g) => n + g.entries.length,0);
        const total = group ? dollars(...totals[i-1].slice(1)) : '$2.2M+';
        return heading(count + (count === 1 ? ' award' : ' awards'),total) +
          bars(entries,group ? 450 : 1100,dollars) +
          note('Subtotals use listed amounts. A plus sign marks a minimum.');
      }
    },
    learning: {
      label:'Research methods',
      options:['Outcomes','Reflections','Synthesis'],
      icons:['outcomes','journal','compare'],
      steps:[
        ['Measure performance','I use Python and R to process experimental data and compare student learning outcomes.'],
        ['Read student accounts','I code reflection logs using shared categories to see how students describe their AI-assisted practice.'],
        ['Interpret the evidence','I compare the results with student reflections and review research on deliberate practice. The study is ongoing.']
      ]
    },
    mast: {
      label:'Course platform rollout',
      options:['Plan','Deploy','Report'],
      icons:['plan','deploy','reporting'],
      steps:[
        ['Course requirements','I managed technical requirements for management courses and helped the team design and develop MASt AI.'],
        ['Classroom rollout','I handled day-to-day deployment tasks as the department introduced the platform to faculty and students.'],
        ['Progress for 120+ people','I built Power BI and Excel dashboards to track academic progress and support compliance reporting.']
      ]
    }
  };

  function heading(title, value) {
    return '<div class="cp-heading"><span>' + title + '</span><strong>' + value + '</strong></div>';
  }
  function note(content) {
    return '<div class="cp-note">' + content + '</div>';
  }
  function bars(entries,maxValue,format) {
    return '<div class="cp-rows">' + entries.map(([label, value, lower], index) =>
      '<div class="cp-row"><span>' + label + '</span><b>' + format(value, lower) + '</b>' +
      '<div class="cp-track" aria-hidden="true"><div style="width:' + (value/maxValue*100) + '%;animation-delay:' + (index*55) + 'ms"></div></div></div>'
    ).join('') + '</div>';
  }
  function processPanel(view, i) {
    const [title, text] = view.steps[i];
    return '<div class="cp-step"><strong>' + title + '</strong><div>' + text + '</div></div>';
  }

  window.drawDiagram = (container, key) => {
    const view = views[key];
    container.textContent = '';
    if (!view) return;
    container.classList.add('caseplot');
    container.dataset.chart = key;
    const process = Boolean(view.steps);
    const heading = document.createElement('div');
    heading.className = 'cp-title';
    heading.textContent = view.label;
    const group = document.createElement('div');
    group.className = 'cp-switch' + (process ? ' cp-path' : '');
    group.setAttribute('role','group');
    group.setAttribute('aria-label',view.label);
    const panel = document.createElement('div');
    panel.className = 'cp-panel';
    panel.setAttribute('aria-live','polite');
    panel.setAttribute('aria-atomic','true');
    const buttons = view.options.map((label,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cp-control';
      if (process) {
        button.innerHTML = '<span class="cp-badge"><svg width="28" height="28" viewBox="0 0 36 36" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
          icons[view.icons[i]] + '</svg></span>';
      }
      button.appendChild(document.createTextNode(label));
      button.addEventListener('click',() => choose(i));
      button.addEventListener('keydown', e => {
        const count = buttons.length;
        const position = {ArrowRight:(i+1)%count,ArrowLeft:(i+count-1)%count,Home:0,End:count-1}[e.key];
        if (position == null || e.metaKey || e.altKey || e.ctrlKey) return;
        e.preventDefault();
        buttons[position].focus();
        choose(position);
      });
      group.appendChild(button);
      return button;
    });
    let selected = -1;
    function choose(index) {
      if (index === selected) return;
      selected = index;
      buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(index===i)));
      panel.innerHTML = process ? processPanel(view,index) : view.display(index);
    }
    choose(0);
    container.append(heading,group,panel);
  };
})();
